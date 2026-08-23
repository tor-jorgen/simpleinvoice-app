export default interface DialogDef {
  open: boolean;
  messageKey: string | null;
  params?: Record<string, unknown> | null;
  additionalMessage?: string | null;
}
