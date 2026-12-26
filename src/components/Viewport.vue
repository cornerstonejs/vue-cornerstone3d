<script setup lang="ts">
import { ref, onBeforeUnmount, onMounted } from "vue"
import {
  RenderingEngine,
  Enums,
  cache,
  displaySetRegistry,
  type PlanarViewport,
} from "@cornerstonejs/core"
import { wadors, type Types as DicomTypes } from "@cornerstonejs/dicom-image-loader"
import { api } from "dicomweb-client"

interface ImageMetadataParams {
  StudyInstanceUID: string;
  SeriesInstanceUID: string;
  SOPInstanceUID?: string | null;
  wadoRsRoot: string;
  client?: api.DICOMwebClient | null;
}

const elementRef = ref<HTMLDivElement | null>(null)
const displaySetId = "ct"
let renderingEngine: RenderingEngine | undefined

async function createImageIdsAndCacheMetaData({
  StudyInstanceUID,
  SeriesInstanceUID,
  SOPInstanceUID = null,
  wadoRsRoot,
  client = null,
}: ImageMetadataParams) {
  const SOP_INSTANCE_UID = "00080018"
  const SERIES_INSTANCE_UID = "0020000E"

  const studySearchOptions = {
    studyInstanceUID: StudyInstanceUID,
    seriesInstanceUID: SeriesInstanceUID,
  }

  const dicomClient =
    client ?? new api.DICOMwebClient({ url: wadoRsRoot, singlepart: true })
  const instances = await dicomClient.retrieveSeriesMetadata(studySearchOptions)

  // The page may have closed while the metadata was on its way.
  if (!elementRef.value) {
    return
  }

  return instances.map((instanceMetaData) => {
    const seriesUID = instanceMetaData[SERIES_INSTANCE_UID]?.Value?.[0]
    if (!seriesUID) {
      throw new Error('Series Instance UID not found in metadata')
    }

    const sopUID = instanceMetaData[SOP_INSTANCE_UID]?.Value?.[0]
    if (!sopUID && !SOPInstanceUID) {
      throw new Error('SOP Instance UID not found in metadata')
    }

    const SOPInstanceUIDToUse = SOPInstanceUID || sopUID

    const prefix = "wadors:"
    const imageId =
      prefix +
      wadoRsRoot +
      "/studies/" +
      StudyInstanceUID +
      "/series/" +
      seriesUID +
      "/instances/" +
      SOPInstanceUIDToUse +
      "/frames/1"

    wadors.metaDataManager.add(
      imageId,
      instanceMetaData as DicomTypes.WADORSMetaData
    )
    return imageId
  })
}

onMounted(async () => {
  const imageIds = await createImageIdsAndCacheMetaData({
    StudyInstanceUID:
      "2.16.840.1.114362.1.11972228.22789312658.616067305.306.2",
    SeriesInstanceUID:
      "2.16.840.1.114362.1.11972228.22789312658.616067305.306.3",
    wadoRsRoot: "https://d14fa38qiwhyfd.cloudfront.net/dicomweb",
  })

  if (!imageIds || !elementRef.value) {
    return
  }

  renderingEngine = new RenderingEngine("myRenderingEngine")
  const viewportId = "CT_STACK"
  renderingEngine.enableElement({
    viewportId,
    type: Enums.ViewportType.PLANAR,
    element: elementRef.value,
  })

  const viewport = renderingEngine.getViewport<PlanarViewport>(viewportId)
  displaySetRegistry.add(displaySetId, { imageIds })

  // A sagittal mount creates and loads the volume from the registered images.
  await viewport.setDisplaySets({
    displaySetId,
    options: { orientation: Enums.OrientationAxis.SAGITTAL },
  })
})

onBeforeUnmount(async () => {
  if (!renderingEngine) {
    return
  }

  const imageIds = displaySetRegistry.get(displaySetId)?.imageIds ?? []
  renderingEngine.destroy()
  displaySetRegistry.remove(displaySetId)
  cache.purgeVolumeCache()

  // In-flight frames still need their metadata. Home may reopen while they decode.
  await Promise.allSettled(
    imageIds.map((id) => cache.getImageLoadObject(id)?.promise)
  )
  if (!displaySetRegistry.has(displaySetId)) {
    cache.purgeCache()
    wadors.metaDataManager.purge()
  }
})
</script>

<template>
  <div
    ref="elementRef"
    style="width: 512px; height: 512px; background-color: #000"
  ></div>
</template>
