/**
 * "Did you reach them?" is only for a return from Messages that Ducktin opened.
 * Leaving the app any other way keeps the page that was already on screen.
 */

let personId: string | null = null;
let opened = false;
let leftApp = false;

export function beginMessagingHandoff(id: string) {
  personId = id;
  opened = true;
  leftApp = false;
}

export function noteMessagingAppState(status: string) {
  if (opened && (status === 'inactive' || status === 'background')) {
    leftApp = true;
  }
}

export function takeMessagingReturn(): string | null {
  if (!opened || !leftApp || !personId) {
    return null;
  }
  const id = personId;
  personId = null;
  opened = false;
  leftApp = false;
  return id;
}

export function messagingHandoffOpen(): boolean {
  return opened;
}
