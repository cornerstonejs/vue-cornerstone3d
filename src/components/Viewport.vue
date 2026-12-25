<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'
import { Enums, eventTarget, type PlanarViewport, RenderingEngine } from '@cornerstonejs/core'
import {
  Enums as ToolsEnums,
  LengthTool,
  PanTool,
  StackScrollTool,
  ToolGroupManager,
  WindowLevelTool,
  ZoomTool,
} from '@cornerstonejs/tools'

const props = defineProps<{ displaySetId: string }>()

const { IMAGE_LOAD_FAILED } = Enums.Events
const { KeyboardBindings, MouseBindings } = ToolsEnums

const element = useTemplateRef('element')
const error = ref('')

// The id of the engine, the viewport and the tool group. It differs in each
// component, so a page can show several viewports.
const id = useId()

// Keep Cornerstone objects out of ref() and reactive(). Vue would wrap them in
// proxies, which are slower and no longer === the objects that Cornerstone
// returns. Use a plain variable, or shallowRef() if the template needs it.
let renderingEngine: RenderingEngine | undefined

const resizeObserver = new ResizeObserver(() => renderingEngine?.resize())

onMounted(async () => {
  renderingEngine = new RenderingEngine(id)
  renderingEngine.enableElement({
    viewportId: id,
    type: Enums.ViewportType.PLANAR,
    element: element.value!,
  })
  addTools()
  resizeObserver.observe(element.value!)
  eventTarget.addEventListener(IMAGE_LOAD_FAILED, showImageError)

  try {
    await renderingEngine.getViewport<PlanarViewport>(id).setDisplaySets({
      displaySetId: props.displaySetId,
      options: { orientation: Enums.OrientationAxis.SAGITTAL },
    })
  } catch (reason) {
    error.value = `The series could not be shown. ${reason}`
  }
})

onBeforeUnmount(() => {
  eventTarget.removeEventListener(IMAGE_LOAD_FAILED, showImageError)
  resizeObserver.disconnect()
  ToolGroupManager.destroyToolGroup(id)
  renderingEngine?.destroy()
})

function addTools() {
  const toolGroup = ToolGroupManager.createToolGroup(id)!
  const bindings = {
    [WindowLevelTool.toolName]: { mouseButton: MouseBindings.Primary },
    [LengthTool.toolName]: {
      mouseButton: MouseBindings.Primary,
      modifierKey: KeyboardBindings.Shift,
    },
    [PanTool.toolName]: { mouseButton: MouseBindings.Auxiliary },
    [ZoomTool.toolName]: { mouseButton: MouseBindings.Secondary },
    [StackScrollTool.toolName]: { mouseButton: MouseBindings.Wheel },
  }

  for (const [toolName, binding] of Object.entries(bindings)) {
    toolGroup.addTool(toolName)
    toolGroup.setToolActive(toolName, { bindings: [binding] })
  }
  toolGroup.addViewport(id, id)
}

function showImageError() {
  error.value = 'Some images could not be loaded.'
}
</script>

<template>
  <p v-if="error" role="alert">{{ error }}</p>
  <div ref="element" class="viewport" @contextmenu.prevent></div>
</template>

<style scoped>
.viewport {
  height: min(70vh, 640px);
  background: #000;
}
</style>
