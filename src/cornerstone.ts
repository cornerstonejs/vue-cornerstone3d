import { displaySetRegistry, init as initCore } from '@cornerstonejs/core'
import { init as initDicomImageLoader } from '@cornerstonejs/dicom-image-loader'
import { utilities as metadataUtilities } from '@cornerstonejs/metadata'
import {
  addTool,
  init as initTools,
  LengthTool,
  PanTool,
  StackScrollTool,
  WindowLevelTool,
  ZoomTool,
} from '@cornerstonejs/tools'

export interface Series {
  wadoRsRoot: string
  studyInstanceUID: string
  seriesInstanceUID: string
}

export function initCornerstone() {
  initCore()
  initDicomImageLoader()
  initTools()

  for (const tool of [LengthTool, PanTool, StackScrollTool, WindowLevelTool, ZoomTool]) {
    addTool(tool)
  }
}

/**
 * Reads the metadata of a DICOMweb series and registers its images as one
 * display set. Any number of viewports can show it by the returned id. The
 * images themselves load when a viewport shows them.
 */
export async function loadSeries(series: Series): Promise<string> {
  const url = `${series.wadoRsRoot}/studies/${series.studyInstanceUID}/series/${series.seriesInstanceUID}`
  const response = await fetch(`${url}/metadata`, {
    headers: { Accept: 'application/dicom+json' },
  })

  if (!response.ok) {
    throw new Error(`The server answered ${response.status} for the metadata of the series`)
  }

  const instances: Record<string, { Value?: string[] }>[] = await response.json()
  const imageIds = instances.map((instance) => {
    const sopInstanceUID = instance['00080018']?.Value?.[0]
    const imageId = `wadors:${url}/instances/${sopInstanceUID}/frames/1`

    metadataUtilities.addDicomWebInstance(imageId, instance)
    return imageId
  })

  const displaySetId = series.seriesInstanceUID

  displaySetRegistry.add(displaySetId, { imageIds })
  return displaySetId
}
