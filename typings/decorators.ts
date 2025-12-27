import 'reflect-metadata';

export interface CommandOptions {
  name: string;
  description: string;
  descriptionLocalizations?: Record<string, string>;
  options?: any;
  permissions?: bigint;
  devOnly?: boolean;
  needConnection?: boolean;
  cooldown?: number | false;
  extras?: {
    needConnection?: boolean;
    cooldown?: number | false;
    [key: string]: any;
  };
}

export interface EventOptions {
  name: string;
  once?: boolean;
}

export interface InteractionOptions {
  customId: string;
  permissions?: bigint;
  inGuildOnly?: boolean;
  inGroupDMOnly?: boolean;
  devOnly?: boolean;
  cooldown?: number | false;
  needConnection?: boolean;
  extras?: {
    needConnection?: boolean;
    cooldown?: number | false;
    [key: string]: any;
  };
}

export const Command = (options: CommandOptions): ClassDecorator => {
  return (target: any) => {
    Reflect.defineMetadata('command', options, target);
  };
};

export const Event = (options: EventOptions): ClassDecorator => {
  return (target: any) => {
    Reflect.defineMetadata('event', options, target);
  };
};

export const Button = (options: InteractionOptions): ClassDecorator => {
  return (target: any) => {
    Reflect.defineMetadata('button', options, target);
  };
};

export const Modal = (options: InteractionOptions): ClassDecorator => {
  return (target: any) => {
    Reflect.defineMetadata('modal', options, target);
  };
};

export const SelectMenu = (options: InteractionOptions): ClassDecorator => {
  return (target: any) => {
    Reflect.defineMetadata('selectMenu', options, target);
  };
};
