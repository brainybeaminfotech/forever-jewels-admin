type ExportPdfOptions = {
  fileName?: string
  scale?: number
}

type CanvasSliceOptions = {
  pageWidth: number
  pageHeight: number
  addNewPage?: boolean
  nearFitToleranceMm?: number
}

type DownloadPdfFromContainerOptions<T> = {
  data: T | null | undefined
  setLoading: (loading: boolean) => void
  setPrintData: (data: T | null) => void
  getPdfElement: () => HTMLElement | null
  getFileName: (data: T) => string
  onNoData?: () => void
  onError?: (error: unknown) => void
  preRenderDelayMs?: number
  postRenderDelayMs?: number
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const sanitizePdfFileName = (name?: string) => {
  return `${name || 'config-detail'}.pdf`.replace(/[<>:"/\\|?*\x00-\x1F]/g, '-')
}

export const waitForImagesToLoad = async (container: HTMLElement) => {
  const images = Array.from(container.querySelectorAll('img'))

  if (!images.length) {
    return
  }

  await Promise.all(
    images.map(image => {
      if (image.complete && image.naturalWidth > 0) {
        return Promise.resolve()
      }

      return new Promise<void>(resolve => {
        const finalize = () => {
          image.removeEventListener('load', finalize)
          image.removeEventListener('error', finalize)
          resolve()
        }

        image.addEventListener('load', finalize, { once: true })
        image.addEventListener('error', finalize, { once: true })

        if (typeof image.decode === 'function') {
          image.decode().then(finalize).catch(finalize)
        }
      })
    })
  )
}

export const exportElementAsPdf = async (element: HTMLElement, options?: ExportPdfOptions) => {
  await waitForImagesToLoad(element)

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])

  const addCanvasToPdf = (pdf: any, canvas: HTMLCanvasElement, config: CanvasSliceOptions) => {
    const { pageWidth, pageHeight, addNewPage = false, nearFitToleranceMm = 0 } = config

    const imageWidth = pageWidth
    const imageHeight = (canvas.height * imageWidth) / canvas.width

    if (addNewPage) {
      pdf.addPage()
    }

    // If this capture already fits in a single page, keep it clean and avoid additional slicing.
    if (imageHeight <= pageHeight) {
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imageWidth, imageHeight)

      return
    }

    // html2canvas can produce tiny rounding overflows (for example 297.02mm on a 297mm page).
    // In those cases, scale the page image down slightly instead of creating an unwanted extra page.
    if (imageHeight <= pageHeight + nearFitToleranceMm) {
      const scale = pageHeight / imageHeight
      const fittedWidth = imageWidth * scale
      const xOffset = (pageWidth - fittedWidth) / 2

      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', xOffset, 0, fittedWidth, pageHeight)

      return
    }

    const imageData = canvas.toDataURL('image/png')
    let heightLeft = imageHeight
    let position = 0

    pdf.addImage(imageData, 'PNG', 0, position, imageWidth, imageHeight)
    heightLeft -= pageHeight

    while (heightLeft > 0) {
      position = heightLeft - imageHeight
      pdf.addPage()
      pdf.addImage(imageData, 'PNG', 0, position, imageWidth, imageHeight)
      heightLeft -= pageHeight
    }
  }

  const captureOptions = {
    scale: options?.scale ?? 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false
  } as const

  const pdf = new jsPDF('p', 'mm', 'a4')
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()

  const pageElements = Array.from(element.querySelectorAll<HTMLElement>('.pdf-page'))

  if (pageElements.length) {
    for (let index = 0; index < pageElements.length; index += 1) {
      const pageElement = pageElements[index]

      await waitForImagesToLoad(pageElement)

      const canvas = await html2canvas(pageElement, captureOptions)

      addCanvasToPdf(pdf, canvas, {
        pageWidth,
        pageHeight,
        addNewPage: index > 0,
        nearFitToleranceMm: 1
      })
    }

    pdf.save(sanitizePdfFileName(options?.fileName))

    return
  }

  const canvas = await html2canvas(element, captureOptions)

  addCanvasToPdf(pdf, canvas, {
    pageWidth,
    pageHeight
  })

  pdf.save(sanitizePdfFileName(options?.fileName))
}

export const downloadPdfFromContainer = async <T>(options: DownloadPdfFromContainerOptions<T>) => {
  const {
    data,
    setLoading,
    setPrintData,
    getPdfElement,
    getFileName,
    onNoData,
    onError,
    preRenderDelayMs = 300,
    postRenderDelayMs = 150
  } = options

  if (!data) {
    onNoData?.()

    return
  }

  try {
    setLoading(true)
    setPrintData(data)
    await delay(preRenderDelayMs)

    const pdfElement = getPdfElement()

    if (!pdfElement) {
      throw new Error('PDF content is not ready')
    }

    await delay(postRenderDelayMs)
    await exportElementAsPdf(pdfElement, {
      fileName: getFileName(data)
    })
  } catch (error) {
    onError?.(error)
  } finally {
    setLoading(false)
    setPrintData(null)
  }
}
