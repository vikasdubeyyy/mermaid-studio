import { Command } from "cmdk";

export interface PaletteAction {
  id: string;
  label: string;
  shortcut?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  actions: PaletteAction[];
}

export function CommandPalette({ open, onClose, actions }: CommandPaletteProps) {
  return (
    <Command.Dialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      label="Command palette"
      className="command-palette"
    >
      <Command.Input placeholder="Type a command…" autoFocus />
      <Command.List>
        <Command.Empty>No matching commands.</Command.Empty>
        <Command.Group heading="Actions">
          {actions.map((a) => (
            <Command.Item
              key={a.id}
              onSelect={() => {
                a.run();
                onClose();
              }}
            >
              <span>{a.label}</span>
              {a.shortcut && <kbd>{a.shortcut}</kbd>}
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
