import { isNonEmptyArray, isNonEmptyString } from '@sniptt/guards';

import { type MessageChannelEntity } from 'src/engine/metadata-modules/message-channel/entities/message-channel.entity';
import { type GetOneMessageListResponse } from 'src/modules/messaging/message-import-manager/types/get-message-lists-response.type';

// No list means no folder to sync, not an empty mailbox to diff against.
export const isFullSyncMessageLists = ({
  messageLists,
  messageChannel,
}: {
  messageLists: Pick<GetOneMessageListResponse, 'previousSyncCursor'>[];
  messageChannel: Pick<MessageChannelEntity, 'syncCursor'>;
}): boolean =>
  isNonEmptyArray(messageLists) &&
  messageLists.every(
    (messageList) => !isNonEmptyString(messageList.previousSyncCursor),
  ) &&
  !isNonEmptyString(messageChannel.syncCursor);
