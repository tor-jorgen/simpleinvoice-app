import Identifiable from '../../model/Identifiable.ts';

export type Row<T extends Identifiable> = T & {
  name: string;
  inactive?: boolean;
  actions: {
    view: boolean;
    edit: boolean;
    delete: boolean;
    doc: boolean;
  };
};
