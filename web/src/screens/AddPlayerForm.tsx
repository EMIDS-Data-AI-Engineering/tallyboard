import type { PlayerRegistry } from "../playerRegistry/PlayerRegistry";
import PlayerNameForm, { type Notice } from "./PlayerNameForm";

interface AddPlayerFormProps {
  registry: PlayerRegistry;
  onRegistered: () => void;
}

function describeRegistration(name: string, created: boolean): Notice {
  return created
    ? { title: "Player added!", message: `${name} has been saved to the registry.` }
    : { title: "Already saved", message: `${name} is already in the registry.` };
}

export default function AddPlayerForm({ registry, onRegistered }: AddPlayerFormProps) {
  function registerName(rawName: string): Notice {
    const { player, created } = registry.registerPlayer(rawName);
    onRegistered();
    return describeRegistration(player.name, created);
  }

  return (
    <PlayerNameForm
      heading="Add new player"
      hint="Full name as it will appear on the scoreboard."
      submitLabel="Add player"
      onSubmitName={registerName}
    />
  );
}
