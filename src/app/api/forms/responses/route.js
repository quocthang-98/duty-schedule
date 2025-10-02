import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { google } from "googleapis";
import { NextResponse } from "next/server";

export async function GET(request) {

    const { searchParams } = new URL(request.url);
    const FORM_ID = searchParams.get('formId');

    // Parameter Validation
    if (!FORM_ID) {
        return NextResponse.json(
            { error: "Missing 'formId' query parameter." },
            { status: 400 }
        );
    }

    // Authentication Check
    const session = await getServerSession(authOptions);

    if (!session || !session.accessToken) {
        return NextResponse.json({ error: "Unauthorized or missing token." }, { status: 401 });
    }

    const accessToken = session.accessToken;

    try {
        const auth = new google.auth.OAuth2();
        auth.setCredentials({ access_token: accessToken });

        const forms = google.forms({ version: 'v1', auth });

        const [structureResponse, responsesResponse] = await Promise.all([
            forms.forms.get({
                formId: FORM_ID,
            }),
            forms.forms.responses.list({
                formId: FORM_ID,
            })
        ])

        return NextResponse.json({
          structure: structureResponse.data,
          responses: responsesResponse.data.responses || [] // returns an empty array if there is no responses
        });

    } catch (error) {
        console.error("Error fetching Google Forms responses:", error);

        const status = error.code === 403 ? 403 : 500;
        return NextResponse.json(
            { error: "Failed to fetch Google Forms responses.", details: error.message },
            { status: status }
        );
    }
}

/* HERE IS THE CODE FOR THE FORM STRUCTURE */
/*
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { google } from "googleapis";
import { NextResponse } from "next/server";

export async function GET(request) {

    const { searchParams } = new URL(request.url);
    const FORM_ID = searchParams.get('formId');

    // Catch parameter error
    if (!FORM_ID) {
        return NextResponse.json(
            { error: "Missing 'formId' query parameter." }, 
            { status: 400 }
        );
    }

    // Retrieve the entire session object
    const session = await getServerSession(authOptions);

    if (!session || !session.accessToken) {
        return NextResponse.json({ error: "Unauthorized or missing token." }, { status: 401 });
    }

    const accessToken = session.accessToken;

    try {
        const auth = new google.auth.OAuth2();
        auth.setCredentials({ access_token: accessToken });

        const forms = google.forms({ version: 'v1', auth });

        const response = await forms.forms.get({
            formId: FORM_ID,
        });

        return NextResponse.json(response.data);

    } catch (error) {
        console.error("Error fetching Google Forms responses:", error);
        
        const status = error.code === 403 ? 403 : 500;
        return NextResponse.json(
            { error: "Failed to fetch Google Forms responses.", details: error.message }, 
            { status: status }
        );
    }
}
*/