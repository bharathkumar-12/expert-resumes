import { buildDocDefinition, pdfFileName } from '~/lib/pdf.js';

/**
 * Generates the PDF in the browser. pdfmake and its bundled fonts are large,
 * so they are only fetched the first time someone presses "Download PDF".
 */
export function usePdfExport() {
  const busy = ref(false);
  const error = ref('');

  async function download(resume) {
    busy.value = true;
    error.value = '';
    try {
      const [core, fonts] = await Promise.all([import('pdfmake/build/pdfmake'), import('pdfmake/build/vfs_fonts')]);
      const pdfMake = core.default?.createPdf ? core.default : core;
      pdfMake.vfs = fonts.pdfMake?.vfs ?? fonts.default?.pdfMake?.vfs ?? fonts.default ?? fonts;
      const blob = await new Promise((resolve, reject) => {
        try {
          pdfMake.createPdf(buildDocDefinition(resume)).getBlob(resolve);
        } catch (e) {
          reject(e);
        }
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = pdfFileName(resume);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      return { ok: true, name: a.download };
    } catch (e) {
      error.value = 'The PDF could not be created in this browser. Try again, or download the JSON backup instead.';
      return { ok: false, error: e };
    } finally {
      busy.value = false;
    }
  }

  return { busy, error, download };
}
