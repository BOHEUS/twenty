import { whatsAppApiRequest } from 'src/logic-functions/data/whatsapp-api-request.util';

export const downloadWhatsAppFile = async ({
  accessToken,
  mediaId,
}: {
  accessToken: string;
  mediaId: string;
}) => {
  const { url, mime_type } = await whatsAppApiRequest({
    accessToken,
    endpoint: 'GET /{mediaId}',
    pathParams: { mediaId },
  });

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error(`WhatsApp media download failed with status ${response.status}`);
  }

  return { fileBuffer: Buffer.from(await response.arrayBuffer()), mimeType: mime_type };
};
