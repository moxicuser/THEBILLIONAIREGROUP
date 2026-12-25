export type EnrollState = {
  ok: boolean;
  message: string | null;
  factorId: string | null;
  qrCode: string | null;
  secret: string | null;
};

export type ConfirmState = { ok: boolean; message: string | null };

export const initialEnrollState: EnrollState = {
  ok: false,
  message: null,
  factorId: null,
  qrCode: null,
  secret: null,
};

export const initialConfirmState: ConfirmState = { ok: false, message: null };
