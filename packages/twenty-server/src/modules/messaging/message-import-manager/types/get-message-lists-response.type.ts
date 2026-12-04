export type GetOneMessageListResponse = {
  messageExternalIds: string[];
  messageExternalIdsToDelete: string[];
  previousSyncCursor: string | null;
  nextSyncCursor: string;
  folderId: string | undefined;
  // Set when the list is narrower than the mailbox: a full sync keeps these.
  mailboxMessageExternalIds?: string[];
};

export type GetMessageListsResponse = Array<GetOneMessageListResponse>;
