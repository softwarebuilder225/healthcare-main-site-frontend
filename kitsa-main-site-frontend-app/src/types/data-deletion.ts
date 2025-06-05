export interface GeneralFormState {
  email: string;
  dataType: string;
  additionalInfo: string;
}

export interface FacebookFormState {
  fbUserId: string;
  fbEmail: string;
}

export interface AccountFormState {
  accEmail: string;
  password: string;
  reason: string;
  confirmed: boolean;
}