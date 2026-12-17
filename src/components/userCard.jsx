import React, { useEffect, useState } from 'react';
import styled from "styled-components";

import { BASE_URL } from "../"

import { Avatar } from "./avatar";
import { getEvent, Crew } from "@phoenixlan/phoenix.js";

import { dateOfBirthToAge, formatPersonaliaName, PERSONALIA_NOT_SET, position_mapping_to_string } from '../utils/user';

import { PageLoading } from './pageLoading';
import { Link } from 'react-router-dom';
import { useBrand } from '../contexts/brand';

const S = {
    Container: styled.div`
        display: flex;
        flex-direction: column;
    `,
    AvatarPart: styled.div`
    flex: 1;
    `,
    TextPart: styled.div`
    flex: 1;
    `
}


export const UserCard = ({ user }) => {
    const { currentEvent } = useBrand();
    const [ positionMappings, setPositionMappings ] = useState([]);
    const [ loading, setLoading ] = useState(true);
    useEffect(async () => {
        const positionMappings = await Promise.all(user.position_mappings.map(async (position_mapping) => {
                position_mapping.event = position_mapping.event_uuid ? await getEvent(position_mapping.event_uuid) : null;
                const position = position_mapping.position;
                if(position.crew_uuid) {
                    position.crew = await Crew.getCrew(position.crew_uuid);
                    if(position.team_uuid) {
                        position.team = position.crew.teams.find((team) => team.uuid == position.team_uuid)
                    }
                }
                return position_mapping
            }))
        setPositionMappings(positionMappings)
        setLoading(false);
    }, []);

    if(loading) {
        return (<PageLoading />)
    } else {
        const personalia = user.personalia;
        const age = personalia ? dateOfBirthToAge(personalia.birthdate) : null;
        return (
            <S.Container>
                <S.AvatarPart>
                    <Avatar user={user}>
                    </Avatar>
                </S.AvatarPart>
                <S.TextPart>
                    <h1>{formatPersonaliaName(personalia)}</h1>
                    <p>Født: {personalia ? <>{personalia.birthdate} ({age} år) { currentEvent !== null ?
                        (currentEvent.age_limit_inclusive !== -1 && currentEvent.age_limit_inclusive < age)
                        ? (<b>For gammel!</b>)
                        : null
                    : (<i>...</i>) }</> : PERSONALIA_NOT_SET}</p>
                    <p>Kjønn: {personalia ? (personalia.gender === "male" ? "Mann" : "Kvinne") : PERSONALIA_NOT_SET}</p>
                    <p>Dato registrert: {new Date(user.created*1000).toLocaleString()}</p>
                    <p>Telefonnummer: {personalia?.phone ?? PERSONALIA_NOT_SET}</p>
                    <p>E-post addresse: {user.email}</p>
                    <h2>Nåværende stillinger</h2>
                    <ul>
                    {
                        positionMappings
                            .filter(mapping => !mapping.event_uuid || mapping.event_uuid === currentEvent?.uuid)
                            .map(mapping => (<li>{position_mapping_to_string(mapping)} {!mapping.event ? (<>(<b>Permanent</b>)</>) : null}</li>))
                    }
                    </ul>
                    <h2>Tidligere stillinger</h2>
                    <ul>
                    {
                        positionMappings
                            .filter(mapping => mapping.event_uuid && mapping.event_uuid !== currentEvent?.uuid)
                            .map(mapping => (<li>{position_mapping_to_string(mapping)} {mapping.event ? mapping.event.name : (<b>Permanent</b>)}</li>))
                    }
                    </ul>
                    <Link to={`/user/${user.uuid}`}>Bruker-side</Link>
                </S.TextPart>
            </S.Container>
        )
    }
}
