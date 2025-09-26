export type SetListRecord = {
    id: string;
    name: string;
    songSlugs: string[];
    updatedAt: string;
};

export type SetListPayload = {
    name: string;
    songSlugs: string[];
};

export type SetListStore = {
    setLists: SetListRecord[];
};
