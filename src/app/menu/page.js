'use client'

import { useState } from "react";

import FormsFetcher from "@/components/fetchers/FormsFetcher";
import ResponsesFetcher from "@/components/fetchers/ResponsesFetcher";
import Header from "@/components/header/Header";
import ScheduleGenerator from "@/components/schedule/ScheduleGenerator";

export default function Menu () {

    const [responses, setResponses] = useState(null);

    return (
        <>
            <Header />
            <h1>Hello bro, this is the menu</h1>
            <FormsFetcher />

            {responses ? (
                <ScheduleGenerator responses={responses} /> 
            ) : (
                <p>Loading responses or waiting for data...</p>
            )}
        </>
    )
}