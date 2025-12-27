import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import 'reflect-metadata';
import type { Button, ModalSubmit, SelectMenu } from '../../../typings/types';

export const interactions = new Map<string, Button | ModalSubmit | SelectMenu>();

export const loadBotInteractions = async () => {
  const interactionsPath = join(__dirname);
  const categories = ['buttons', 'select-menus', 'modals'];

  for (const category of categories) {
    const categoryPath = join(interactionsPath, category);
    try {
      if (!statSync(categoryPath).isDirectory()) continue;
    } catch {
      continue;
    }

    const interactionFiles = readdirSync(categoryPath).filter((file) => file.endsWith('.ts') || file.endsWith('.js'));
    for (const file of interactionFiles) {
      const interactionModule = await import(join(categoryPath, file));
      const InteractionClass = interactionModule.default;

      if (!InteractionClass) continue;

      let interaction: Button | ModalSubmit | SelectMenu | undefined;

      if (typeof InteractionClass === 'function') {
        const instance = new InteractionClass();
        const buttonMetadata = Reflect.getMetadata('button', InteractionClass);
        const modalMetadata = Reflect.getMetadata('modal', InteractionClass);
        const selectMenuMetadata = Reflect.getMetadata('selectMenu', InteractionClass);

        const metadata = buttonMetadata || modalMetadata || selectMenuMetadata;

        if (metadata) {
          interaction = {
            customId: metadata.customId,
            extras: metadata.extras,
            execute: instance.execute.bind(instance),
          };
        } else {
          interaction = instance;
        }
      } else {
        interaction = InteractionClass;
      }

      if (interaction && interaction.customId && (interaction as any).execute) {
        interactions.set(interaction.customId, interaction);
      }
    }
  }
};
