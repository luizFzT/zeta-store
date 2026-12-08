import QRCode from 'qrcode';

export async function generateQrDataUrl(text: string, size = 320): Promise<string> {
  return QRCode.toDataURL(text, {
    width: size,
    margin: 2,
    color: {
      dark: '#09090B',
      light: '#FFFFFF',
    },
  });
}

export async function downloadQrPng(text: string, filename: string): Promise<void> {
  const dataUrl = await generateQrDataUrl(text, 512);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
