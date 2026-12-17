
import { useState, useEffect, useContext } from "react"
import { useHistory } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faDownload }  from '@fortawesome/free-solid-svg-icons'
import { dateOfBirthToAge, formatPersonaliaName, PERSONALIA_NOT_SET } from "../../utils/user";
import { Table, SelectableTableRow, TableCell, TableHead, IconContainer, TableRow, TableBody } from "../../components/table";
import { PageLoading } from "../../components/pageLoading";
import { InnerContainerRow, InputLabel, InputSelect, DashboardContent, DashboardHeader, DashboardSubtitle, DashboardTitle, InnerContainer, InputCheckbox, InnerContainerTitle, RowBorder, DropdownCardHeader, DropdownCardContent, DropdownCardContainer, PanelButton, CardContainer, SpanLink } from "../../components/dashboard";

import { useCurrentEvent } from "../../hooks/events/useCurrentEvent";
import { useEvents } from "../../hooks/events/useEvents";
import { useEventNewMembers } from "../../hooks/events/useEventNewMembers";
import { useBrand } from "../../contexts/brand";
import { AuthenticationContext } from "../../components/authentication";
import { hasAnyBrandPermission } from "../../utils/roles";
import { Notice } from "../../components/containers/notice";

export const MembershipList = () => {
    const { brandUuid } = useBrand();
    const [ visibleUUID, setVisibleUUID ] = useState(false);

    let history = useHistory();

    // Import the following React contexts:
    const authContext = useContext(AuthenticationContext);

    // Function availibility control:
    let viewMembershipInformation = false;

    // Check if user has a relevant role and give access to the following functions:
    if (hasAnyBrandPermission(authContext.roles, brandUuid, ["ticket_admin"])) {
        viewMembershipInformation = true;
    }

    const [ currentViewingEvent, setCurrentViewingEvent ] = useState(null);

    const updateViewingEvent = (event) => {
        console.log("Viewing event update")
        setCurrentViewingEvent(event.target.value)
    }

    const { data: currentEvent, isLoading: isLoadingCurrentEvent } = useCurrentEvent(brandUuid);
    const { data: events = [], isLoading: isLoadingEvents } = useEvents(brandUuid);
    const lookupEvent = (currentViewingEvent) ?? currentEvent?.uuid;
    const { data: users = [], isLoading: isLoadingUsers } = useEventNewMembers(lookupEvent);

    const loading = isLoadingCurrentEvent || isLoadingEvents || (lookupEvent && isLoadingUsers);

    useEffect(() => {
        if(!currentViewingEvent && currentEvent) {
            setCurrentViewingEvent(currentEvent.uuid);
        }
    }, [currentEvent, currentViewingEvent]);

    const downloadTextFile = (filename, text) => {
        console.log(text);

        var element = document.createElement('a');
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
        element.setAttribute('download', filename);

        element.style.display = 'none';
        document.body.appendChild(element);

        element.click();

        document.body.removeChild(element);
    }


    const makeCsvFromUsers = (csvUsers) => {
        const csv = csvUsers.map(user => {
            const personalia = user.user_personalia;
            const birthdate = personalia ? new Date(personalia.birthdate).toLocaleString('no-NO', {year: 'numeric', month: '2-digit', day: '2-digit'}) : PERSONALIA_NOT_SET
            const age = personalia ? dateOfBirthToAge(personalia.birthdate) : PERSONALIA_NOT_SET
            return `${formatPersonaliaName(personalia)},${age},${birthdate},${user.membership_personalia?.address ?? PERSONALIA_NOT_SET},${user.membership_personalia?.postal_code ?? PERSONALIA_NOT_SET}`
        }).join("\n")
        const header = "Navn,Alder,Fødselsdag,Addresse,Postnummer\n"
        downloadTextFile(`lan-medlemmer-${currentEvent.name.replace(" ", "-")}.csv`, header+csv);
    }

    const makeCsv = () => {
        makeCsvFromUsers(users)
    }


    if(!viewMembershipInformation) {
        return (
            <>
                <DashboardHeader border>
                    <DashboardTitle>
                        Medlemskap
                    </DashboardTitle>
                </DashboardHeader>
                <DashboardContent>
                    <InnerContainer rowgap>
                        <InnerContainerRow>
                            <Notice type="error" visible>
                                Du har ikke tilgang til å se eller administrere medlemskap.
                            </Notice>
                        </InnerContainerRow>
                    </InnerContainer>
                </DashboardContent>
            </>
        )
    } else if(loading) {
        return (
            <PageLoading />
        )
    } else {
        return (
            <>
                <DashboardHeader border>
                    <DashboardTitle>
                        Medlemskap
                    </DashboardTitle>
                    <DashboardSubtitle>
                        {users.length} medlemskap fra dette arrangementet
                    </DashboardSubtitle>
                </DashboardHeader>
                <DashboardContent>
                    <InnerContainer>
                        <InnerContainerRow mobileNoGap>
                            <PanelButton onClick={() => makeCsv()} icon={faDownload}>Eksporter CSV</PanelButton>
                        </InnerContainerRow>
                    </InnerContainer>

                    <InnerContainer>
                        <InnerContainerRow>
                            Systemet støtter oversikt over medlemskap.<br/>
                            En bruker får medlemskap og vises i listen under når det kjøpes en billett som gir medlemskap.<br />
                            Informasjon om medlemmer kan hentes ut fra systemet ved å velge et arrangement, og trykke eksporter.<br />
                            Systemet vil opprette en .csv fil som inneholder informasjonen til alle medlemmene.
                        </InnerContainerRow>
                    </InnerContainer>

                    <InnerContainer>
                        <InnerContainerRow>
                            <InnerContainer flex="1">
                                <InputLabel small>Vis medlemskap fra</InputLabel>
                                <InputSelect value={currentViewingEvent} onChange={updateViewingEvent}>
                                    {
                                        events.map((event) => (<option value={event.uuid}>{event.name} {currentEvent ? event.uuid == currentEvent.uuid ? "(Nåværende)" : null : null}</option>))
                                    }
                                </InputSelect>
                            </InnerContainer>
                            <InnerContainer flex="2" />
                        </InnerContainerRow>
                    </InnerContainer>

                    <InnerContainer>
                        <Table>
                            <TableHead border>
                                <TableRow>
                                    <TableCell as="th" flex="10" mobileHide visible={!visibleUUID}>UUID <SpanLink onClick={() => setVisibleUUID(!visibleUUID)}>{visibleUUID ? "(Skjul UUID)" : null}</SpanLink></TableCell>
                                    <TableCell as="th" flex="6" mobileFlex="3">Navn <SpanLink mobileHide onClick={() => setVisibleUUID(!visibleUUID)}>{visibleUUID ? null : "(Vis UUID)"}</SpanLink></TableCell>
                                    <TableCell as="th" flex="2" mobileFlex="1">Alder</TableCell>
                                    <TableCell as="th" flex="4" mobileHide>Fødselsdato</TableCell>
                                    <TableCell as="th" flex="4" mobileHide>Telefonnummer</TableCell>
                                    <TableCell as="th" flex="5" mobileHide>Addresse</TableCell>
                                    <TableCell as="th" flex="2" mobileHide>Postnr.</TableCell>
                                    <TableCell as="th" center flex="0 24px" mobileHide title="Trykk for å åpne"><IconContainer>...</IconContainer></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {
                                    users.map((user) => (
                                        <SelectableTableRow onClick={e => {history.push(`/user/${user.uuid}`)}}>
                                            <TableCell flex="10" mobileHide consolas visible={!visibleUUID}>{user.uuid}</TableCell>
                                            <TableCell flex="6" mobileFlex="3">{formatPersonaliaName(user.user_personalia)}</TableCell>
                                            <TableCell flex="2" mobileFlex="1">{user.user_personalia ? dateOfBirthToAge(user.user_personalia.birthdate) : PERSONALIA_NOT_SET}</TableCell>
                                            <TableCell flex="4" mobileHide>{ user.user_personalia ? new Date(user.user_personalia.birthdate).toLocaleString('no-NO', {year: 'numeric', month: '2-digit', day: '2-digit'}) : PERSONALIA_NOT_SET }</TableCell>
                                            <TableCell flex="4" mobileHide>{user.user_personalia?.phone ?? PERSONALIA_NOT_SET}</TableCell>
                                            <TableCell flex="5" mobileHide>{user.membership_personalia?.address ?? PERSONALIA_NOT_SET}</TableCell>
                                            <TableCell flex="2" mobileHide>{user.membership_personalia?.postal_code ?? PERSONALIA_NOT_SET}</TableCell>
                                            <TableCell center flex="0 24px" mobileHide><IconContainer><FontAwesomeIcon icon={faArrowRight}/></IconContainer></TableCell>
                                        </SelectableTableRow>
                                    ))
                                }
                            </TableBody>
                        </Table>
                    </InnerContainer>
                </DashboardContent>
            </>
        )
    }
}
