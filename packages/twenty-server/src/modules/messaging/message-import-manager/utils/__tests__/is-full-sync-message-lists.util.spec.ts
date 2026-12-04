import { isFullSyncMessageLists } from 'src/modules/messaging/message-import-manager/utils/is-full-sync-message-lists.util';

describe('isFullSyncMessageLists', () => {
  it('is a full sync when neither the channel nor any list has a cursor', () => {
    expect(
      isFullSyncMessageLists({
        messageLists: [
          { previousSyncCursor: '' },
          { previousSyncCursor: null },
        ],
        messageChannel: { syncCursor: null },
      }),
    ).toBe(true);
  });

  it('is not a full sync when a list resumes from a cursor', () => {
    expect(
      isFullSyncMessageLists({
        messageLists: [{ previousSyncCursor: '' }, { previousSyncCursor: 'x' }],
        messageChannel: { syncCursor: null },
      }),
    ).toBe(false);
  });

  it('is not a full sync when the channel has a cursor', () => {
    expect(
      isFullSyncMessageLists({
        messageLists: [{ previousSyncCursor: '' }],
        messageChannel: { syncCursor: 'history-id' },
      }),
    ).toBe(false);
  });

  it('is not a full sync when there is no list, so nothing gets deleted', () => {
    expect(
      isFullSyncMessageLists({
        messageLists: [],
        messageChannel: { syncCursor: null },
      }),
    ).toBe(false);
  });
});
