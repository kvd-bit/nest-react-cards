export enum Role {
  User = 'user',
  Admin = 'admin',
}

export interface IProfile {
  id: string;
  login: string;
  role: Role;
}

export interface ICredentials {
  login: string;
  password: string;
}

export interface ICard {
  id: string;
  title: string;
  text: string;
  favorite: boolean;
  createdAt: string;
}

export type ICardFields = Pick<ICard, 'title' | 'text'>;

export interface ICardFilters {
  search: string;
  favorite: boolean;
}

export interface ICardsPage {
  items: ICard[];
  total: number;
  nextCursor: string | null;
}

export interface IAssistantAnswer {
  answer: string;
}

export interface IUserRow extends IProfile {
  createdAt: string;
  cardsCount: number;
}

export interface IUsersPage {
  items: IUserRow[];
  total: number;
  pageSize: number;
}
