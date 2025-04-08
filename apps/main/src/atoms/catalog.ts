import { atom } from "jotai";

export interface CatalogCommentState {
  commentAlreadyLeaved: boolean | undefined;
  editComment?: {
    title: string;
    text: string;
  };
}

export const catalogCommentStateAtom = atom<CatalogCommentState>({
  commentAlreadyLeaved: false,
});
