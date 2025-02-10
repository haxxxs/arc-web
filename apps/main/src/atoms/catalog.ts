import { atom } from "jotai";

export interface CatalogCommentState {
  commentAlreadyLeaved: boolean | undefined;
}

export const catalogCommentStateAtom = atom<CatalogCommentState>({
  commentAlreadyLeaved: false,
});
