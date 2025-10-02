import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { google } from "googleapis";
import { NextResponse } from "next/server";

export async function GET(request) {

    // Retrieve the entire session object
    const session = await getServerSession(authOptions);

    if (!session || !session.accessToken) {
        return NextResponse.json({ error: "Unauthorized or missing token." }, { status: 401 });
    }

    const accessToken = session.accessToken;

    try {
        const auth = new google.auth.OAuth2();
        auth.setCredentials({ access_token: accessToken });

        const drive = google.drive({version: 'v3', auth: auth});

        const response = await drive.files.list({
            q: "mimeType='application/vnd.google-apps.form'",
            fields: 'nextPageToken, files(id, name, webViewLink, iconLink)',
        })

        return NextResponse.json(response.data.files);

    } catch (error) {
        console.error("Error fetching Google Forms:", error);
        
        // Use the status code from the error response if available, otherwise default to 500
        const status = error.code || (error.response?.status) || 500;
        return NextResponse.json(
            { error: "Failed to fetch Google Forms list.", details: error.message }, 
            { status: status }
        );
    }
}
