import { addOrReuseName } from "../playerRegistry/registryEntries";
import PlayerNameForm, { type Notice } from "./PlayerNameForm";

interface NewPlayerCardProps {
  registeredNames: readonly string[];
  onAdd: (resolvedName: string) => void;
}

export default function NewPlayerCard({ registeredNames, onAdd }: NewPlayerCardProps) {
  function addToSession(rawName: string): Notice {
    const { name } = addOrReuseName(registeredNames, rawName);
    onAdd(name);
    return { title: "Added to session", message: `${name} is on the session roster.` };
  }

  return (
    <PlayerNameForm
      heading="Add New Player"
      hint="Name will be saved to your registry for future sessions."
      submitLabel="Add"
      submitAriaLabel="Add new player to session"
      placeholder="e.g. Sam Taylor"
      onSubmitName={addToSession}
    />
  );
}
