<template>
  <div class="label-maker">
    <div class="label-toolbar">
      <div class="label-tools label-file">
        <button class="btn-icon" @click="openTemplates">Templates</button>
        <span class="toolbar-sep" aria-hidden="true"></span>
        <button class="btn-icon" @click="importJson">
          <span class="icon" aria-hidden="true"><IconDownload class="lm" :size="16" animateOnHover triggerTarget="closest:button" /></span>
          Import
        </button>
        <button class="btn-icon" @click="exportJson">
          <span class="icon" aria-hidden="true"><IconUpload class="lm" :size="16" animateOnHover triggerTarget="closest:button" /></span>
          Export
        </button>
        <button class="btn-icon" @click="requestReset">
          <span class="icon" aria-hidden="true"><IconPlus class="lm" :size="16" animateOnHover triggerTarget="closest:button" /></span>
          New
        </button>
        <span class="toolbar-sep" aria-hidden="true"></span>
        <label class="prop-label" for="label-size">Label size</label>
        <select id="label-size" v-model="labelSize">
          <option v-for="opt in labelSizes" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>
      <div class="label-tools">
        <button class="btn-icon" @click="addText">
          <span class="icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M6 5h12v2h-5v12h-2V7H6V5z" fill="currentColor" />
            </svg>
          </span>
          Text
        </button>
        <button class="btn-icon" @click="addImage">
          <span class="icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="4" y="6" width="16" height="12" rx="2" stroke="currentColor" stroke-width="1.6" />
              <circle cx="9" cy="11" r="2" fill="currentColor" />
              <path d="M8 16l3-3 3 3 3-4 3 4" stroke="currentColor" stroke-width="1.6" />
            </svg>
          </span>
          Image
        </button>
        <button class="btn-icon" @click="addBarcode">
          <span class="icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="4" y="6" width="2" height="12" fill="currentColor" />
              <rect x="8" y="6" width="1" height="12" fill="currentColor" />
              <rect x="11" y="6" width="2" height="12" fill="currentColor" />
              <rect x="15" y="6" width="1" height="12" fill="currentColor" />
              <rect x="18" y="6" width="2" height="12" fill="currentColor" />
            </svg>
          </span>
          Barcode
        </button>
        <button class="btn-icon" @click="addQrcode">
          <span class="icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.6" />
              <rect x="14" y="4" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.6" />
              <rect x="4" y="14" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.6" />
              <rect x="14" y="14" width="2" height="2" fill="currentColor" />
              <rect x="18" y="14" width="2" height="2" fill="currentColor" />
              <rect x="16" y="16" width="2" height="2" fill="currentColor" />
              <rect x="14" y="18" width="2" height="2" fill="currentColor" />
              <rect x="18" y="18" width="2" height="2" fill="currentColor" />
            </svg>
          </span>
          QR
        </button>
        <button class="btn-icon" @click="addRect">
          <span class="icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="5" y="7" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.6" />
            </svg>
          </span>
          Rect
        </button>
        <button class="btn-icon" @click="addEllipse">
          <span class="icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <ellipse cx="12" cy="12" rx="7" ry="5" stroke="currentColor" stroke-width="1.6" />
            </svg>
          </span>
          Ellipse
        </button>
        <button class="btn-icon" @click="addLine">
          <span class="icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M6 17L18 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
          </span>
          Line
        </button>
      </div>
      <div class="label-tools">
        <button class="btn-icon" @click="duplicateSelected">
          <span class="icon" aria-hidden="true"><IconCopy class="lm" :size="16" animateOnHover triggerTarget="closest:button" /></span>
          Duplicate
        </button>
        <button class="btn-icon" @click="deleteSelected">
          <span class="icon" aria-hidden="true"><IconTrash class="lm" :size="16" animateOnHover triggerTarget="closest:button" /></span>
          Delete
        </button>
        <button class="btn-icon" @click="undo">
          <span class="icon" aria-hidden="true"><IconUndo class="lm" :size="16" animateOnHover triggerTarget="closest:button" /></span>
          Undo
        </button>
        <button class="btn-icon" @click="redo">
          <span class="icon" aria-hidden="true"><IconRedo class="lm" :size="16" animateOnHover triggerTarget="closest:button" /></span>
          Redo
        </button>
        <button class="btn-icon" @click="raiseSelected">
          <span class="icon" aria-hidden="true"><IconArrowUp class="lm" :size="16" animateOnHover triggerTarget="closest:button" /></span>
          Raise
        </button>
        <button class="btn-icon" @click="lowerSelected">
          <span class="icon" aria-hidden="true"><IconArrowDown class="lm" :size="16" animateOnHover triggerTarget="closest:button" /></span>
          Lower
        </button>
      </div>
    </div>
    <div class="label-workspace">
      <div class="label-editor-wrap">
        <LabelEditor
          ref="editorRef"
          class="label-canvas-wrap"
          :width="labelWidthPx"
          :height="labelHeightPx"
          :zoom="zoom"
          :rulers="showRulers"
          @change-bitmap="setBitmap"
          @selection-change="onSelectionChange"
          @layout-change="scheduleAutosave"
        />
        <div class="label-zoom-panel" role="group" aria-label="Zoom controls">
          <button class="btn-icon" @click="zoomOut" title="Zoom out">
            <span class="icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.6" />
                <path d="M8 11h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                <path d="M16.5 16.5L20 20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              </svg>
            </span>
          </button>
          <span class="zoom-value">{{ zoomLabel }}</span>
          <button class="btn-icon" @click="zoomIn" title="Zoom in">
            <span class="icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.6" />
                <path d="M11 8v6M8 11h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                <path d="M16.5 16.5L20 20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              </svg>
            </span>
          </button>
          <span class="zoom-divider" aria-hidden="true"></span>
          <button class="btn-icon" @click="resetZoom" title="Reset zoom">Reset</button>
          <span class="zoom-divider" aria-hidden="true"></span>
          <button class="btn-icon" :class="{ active: showRulers }" @click="showRulers = !showRulers" title="Show rulers in millimetres">Rulers</button>
        </div>
      </div>
      <div class="label-properties">
        <div class="prop-header">Properties</div>
        <div v-if="selected" class="prop-align" role="group" aria-label="Align">
          <span class="prop-label prop-align-label">Align to {{ selectionCount > 1 ? "selection" : "label" }}</span>
          <button class="btn-icon prop-icon" title="Align left" @click="alignTo('left')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16"/><rect x="7" y="6" width="12" height="4" rx="1"/><rect x="7" y="14" width="8" height="4" rx="1"/></svg></button>
          <button class="btn-icon prop-icon" title="Center horizontally" @click="alignTo('hcenter')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><rect x="5" y="6" width="14" height="4" rx="1"/><rect x="8" y="14" width="8" height="4" rx="1"/></svg></button>
          <button class="btn-icon prop-icon" title="Align right" @click="alignTo('right')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4v16"/><rect x="5" y="6" width="12" height="4" rx="1"/><rect x="9" y="14" width="8" height="4" rx="1"/></svg></button>
          <button class="btn-icon prop-icon" title="Align top" @click="alignTo('top')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16"/><rect x="6" y="7" width="4" height="12" rx="1"/><rect x="14" y="7" width="4" height="8" rx="1"/></svg></button>
          <button class="btn-icon prop-icon" title="Center vertically" @click="alignTo('vmiddle')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18"/><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="8" width="4" height="8" rx="1"/></svg></button>
          <button class="btn-icon prop-icon" title="Align bottom" @click="alignTo('bottom')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><rect x="6" y="5" width="4" height="12" rx="1"/><rect x="14" y="9" width="4" height="8" rx="1"/></svg></button>
          <button class="btn-icon prop-icon" title="Spread horizontally (3 or more)" :disabled="selectionCount < 3" @click="spread('h')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16M20 4v16"/><rect x="10" y="7" width="4" height="10" rx="1"/></svg></button>
          <button class="btn-icon prop-icon" title="Spread vertically (3 or more)" :disabled="selectionCount < 3" @click="spread('v')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16M4 20h16"/><rect x="7" y="10" width="10" height="4" rx="1"/></svg></button>
        </div>
        <div v-if="selected && selectionCount > 1" class="prop-empty">
          {{ selectionCount }} elements selected. Drag to move them together, use the arrows to nudge, or align and spread them above.
        </div>
        <div v-else-if="selected">
          <div class="prop-grid prop-grid-4">
            <div class="prop-field">
              <label class="prop-label">X</label>
              <input type="number" v-model.number="form.x" @input="applyForm" />
            </div>
            <div class="prop-field">
              <label class="prop-label">Y</label>
              <input type="number" v-model.number="form.y" @input="applyForm" />
            </div>
            <div class="prop-field">
              <label class="prop-label">W</label>
              <input type="number" v-model.number="form.width" @input="onWidthInput" />
            </div>
            <div class="prop-field">
              <label class="prop-label">H</label>
              <input type="number" v-model.number="form.height" @input="onHeightInput" />
            </div>
          </div>
          <div class="prop-grid prop-grid-2">
            <div class="prop-field">
              <label class="prop-label">Rotation</label>
              <input type="number" v-model.number="form.rotation" @input="applyForm" />
            </div>
            <div class="prop-field">
              <label class="prop-label">Layer</label>
              <div class="prop-layer">{{ layerInfo }}</div>
            </div>
          </div>

          <template v-if="selected.type === 'text'">
            <div class="prop-section">Text</div>
            <textarea v-model="form.text" rows="3" @input="applyForm" />
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">Font</label>
                <select v-model="form.fontFamily" @change="applyForm">
                <optgroup v-if="customFonts.length" label="My fonts">
                  <option v-for="f in customFonts" :key="f.name" :value="f.family">{{ f.name }}</option>
                </optgroup>
                <optgroup label="Sans-Serif">
                  <option value="Inter, sans-serif">Inter</option>
                  <option value="Roboto, sans-serif">Roboto</option>
                  <option value="&quot;Open Sans&quot;, sans-serif">Open Sans</option>
                  <option value="Lato, sans-serif">Lato</option>
                  <option value="Montserrat, sans-serif">Montserrat</option>
                  <option value="Oswald, sans-serif">Oswald</option>
                  <option value="Arial, sans-serif">Arial</option>
                  <option value="Helvetica, sans-serif">Helvetica</option>
                </optgroup>
                <optgroup label="Serif">
                  <option value="&quot;Playfair Display&quot;, serif">Playfair Display</option>
                  <option value="Merriweather, serif">Merriweather</option>
                  <option value="Georgia, serif">Georgia</option>
                  <option value="&quot;Times New Roman&quot;, serif">Times New Roman</option>
                </optgroup>
                <optgroup label="Monospace">
                  <option value="&quot;Roboto Mono&quot;, monospace">Roboto Mono</option>
                  <option value="&quot;Source Code Pro&quot;, monospace">Source Code Pro</option>
                  <option value="&quot;Courier New&quot;, monospace">Courier New</option>
                </optgroup>
                <optgroup label="Display">
                  <option value="Impact, sans-serif">Impact</option>
                  <option value="&quot;Comic Sans MS&quot;, cursive">Comic Sans</option>
                </optgroup>
              </select>
                <button class="btn-icon prop-action font-upload" @click="fontInput?.click()" title="Use your own .ttf, .otf or .woff2 font">Upload font…</button>
                <input ref="fontInput" class="hidden-input" type="file" accept=".ttf,.otf,.woff,.woff2" @change="onFontPicked" />
              </div>
              <div class="prop-field">
                <label class="prop-label">Size</label>
                <input type="number" v-model.number="form.fontSize" @input="applyForm" />
              </div>
            </div>
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">Style</label>
                <div class="prop-inline">
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.bold }"
                    @click="toggleStyle('bold')"
                  >
                    <strong>B</strong>
                  </button>
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.italic }"
                    @click="toggleStyle('italic')"
                  >
                    <em>I</em>
                  </button>
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.underline }"
                    @click="toggleStyle('underline')"
                  >
                    <span class="underline">U</span>
                  </button>
                </div>
              </div>
              <div class="prop-field">
                <label class="prop-label">Color</label>
                <select v-model="form.fill" @change="applyForm">
                  <option v-for="opt in toneOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
            </div>
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">BG</label>
                <select v-model="form.bgFill" @change="applyForm">
                  <option value="transparent">Transparent</option>
                  <option v-for="opt in toneOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
              <div class="prop-field">
                <label class="prop-label">Options</label>
                <div class="prop-inline">
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.noWrap }"
                    @click="toggleTextOption('noWrap')"
                    title="No wrap"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M4 8h16M4 12h10M4 16h16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                      <path d="M18 12h2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.clip }"
                    @click="toggleTextOption('clip')"
                    title="Clip"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <rect x="5" y="5" width="14" height="14" rx="2" stroke="currentColor" stroke-width="1.6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.autoFit }"
                    @click="toggleTextOption('autoFit')"
                    title="Auto-fit"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M7 7h4M7 7v4M17 7h-4M17 7v4M7 17h4M7 17v-4M17 17h-4M17 17v-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">H-Align</label>
                <div class="prop-inline">
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.align === 'left' }"
                    @click="setAlign('left')"
                    title="Left"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M6 8h10M6 12h7M6 16h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.align === 'center' }"
                    @click="setAlign('center')"
                    title="Center"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M7 8h10M9 12h6M6 16h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.align === 'right' }"
                    @click="setAlign('right')"
                    title="Right"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M8 8h10M11 12h7M6 16h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                  </button>
                </div>
              </div>
              <div class="prop-field">
                <label class="prop-label">V-Align</label>
                <div class="prop-inline">
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.verticalAlign === 'top' }"
                    @click="setVAlign('top')"
                    title="Top"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M8 6h8M10 10v8M14 10v8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.verticalAlign === 'middle' }"
                    @click="setVAlign('middle')"
                    title="Middle"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M6 12h12M10 6v12M14 6v12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    class="btn-icon prop-icon"
                    :class="{ active: form.verticalAlign === 'bottom' }"
                    @click="setVAlign('bottom')"
                    title="Bottom"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M8 18h8M10 6v8M14 6v8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </template>

          <template v-else-if="selected.type === 'image'">
            <div class="prop-section">Image</div>
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">Lock</label>
                <input type="checkbox" v-model="form.lockAspect" @change="applyForm" />
              </div>
              <div class="prop-field">
                <label class="prop-label">Scale</label>
                <div class="prop-inline">
                  <input type="range" min="10" max="300" v-model.number="form.imageScale" @input="onScaleInput" />
                  <input type="number" v-model.number="form.imageScale" @input="onScaleInput" />
                </div>
              </div>
            </div>
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">Fit</label>
                <div class="prop-inline fit-buttons">
                  <button class="btn-icon" @click="fitToLabel('contain')" title="Contain" aria-label="Contain">
                    <span class="icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" stroke-width="1.6" />
                        <rect x="7" y="8" width="10" height="8" rx="1.5" stroke="currentColor" stroke-width="1.4" />
                      </svg>
                    </span>
                  </button>
                  <button class="btn-icon" @click="fitToLabel('cover')" title="Cover" aria-label="Cover">
                    <span class="icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" stroke-width="1.6" />
                        <rect x="5.5" y="7" width="13" height="10" rx="1.5" stroke="currentColor" stroke-width="1.4" />
                      </svg>
                    </span>
                  </button>
                  <button class="btn-icon" @click="fitToLabel('original')" title="Original" aria-label="Original">
                    <span class="icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <rect x="6" y="6" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.6" />
                        <path d="M4 8V4h4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                        <path d="M20 16v4h-4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                      </svg>
                    </span>
                  </button>
                </div>
              </div>
              <div class="prop-field">
                <label class="prop-label">B&amp;W Filter</label>
                <select v-model="form.imageFilter" @change="onImageFilterChange">
                  <option v-for="opt in imageFilterOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
            </div>
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">Brightness</label>
                <div class="prop-inline">
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    step="1"
                    v-model.number="form.imageBrightness"
                    @input="onImageFilterChange"
                  />
                  <input type="number" v-model.number="form.imageBrightness" @input="onImageFilterChange" />
                </div>
              </div>
            </div>
            <div class="prop-grid prop-grid-2 prop-image-actions">
              <label class="prop-check">
                <input type="checkbox" v-model="form.imageInvert" @change="onImageFilterChange" />
                Invert
              </label>
              <button class="btn-icon prop-action" @click="openModeCompare">Compare modes</button>
            </div>
          </template>

          <template v-else-if="selected.type === 'barcode'">
            <div class="prop-section">Barcode</div>
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">Type</label>
                <select v-model="form.barcodeType" @change="applyForm">
                  <option value="CODE128">Code128</option>
                  <option value="EAN13">EAN-13</option>
                  <option value="UPC">UPC-A</option>
                  <option value="CODE39">Code39</option>
                </select>
              </div>
              <div class="prop-field">
                <label class="prop-label">Value</label>
                <input type="text" v-model="form.barcodeValue" @input="applyForm" />
              </div>
            </div>
          </template>

          <template v-else-if="selected.type === 'qrcode'">
            <div class="prop-section">QR Code</div>
            <div class="prop-field">
              <label class="prop-label">Value</label>
              <textarea v-model="form.qrValue" rows="2" @input="applyForm" />
            </div>
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">Correction</label>
                <select v-model="form.qrEcLevel" @change="applyForm">
                  <option value="L">Low (7%)</option>
                  <option value="M">Medium (15%)</option>
                  <option value="Q">Quartile (25%)</option>
                  <option value="H">High (30%)</option>
                </select>
              </div>
            </div>
          </template>

          <template v-else>
            <div class="prop-section">Style</div>
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">Fill</label>
                <select v-model="form.fill" @change="applyForm">
                  <option v-for="opt in toneOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
              <div class="prop-field">
                <label class="prop-label">Stroke</label>
                <select v-model="form.stroke" @change="applyForm">
                  <option v-for="opt in toneOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
            </div>
            <div class="prop-grid prop-grid-2">
              <div class="prop-field">
                <label class="prop-label">Stroke W</label>
                <input type="number" v-model.number="form.strokeWidth" @input="applyForm" />
              </div>
              <div class="prop-field" v-if="selected.type === 'rect'">
                <label class="prop-label">Corner</label>
                <input type="number" v-model.number="form.cornerRadius" @input="applyForm" />
              </div>
            </div>
          </template>
        </div>
        <div v-else class="prop-empty">Select an element</div>
      </div>
    </div>
    <input
      ref="imageInput"
      type="file"
      accept="image/*"
      class="hidden-input"
      @change="onImagePicked"
    />
    <input
      ref="jsonInput"
      type="file"
      accept="application/json"
      class="hidden-input"
      @change="onJsonPicked"
    />
    <div v-if="showImportConfirm" class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card">
        <div class="modal-title">Replace current layout?</div>
        <div class="modal-body">Import will replace the current layout. Continue?</div>
        <div class="modal-actions">
          <button class="btn-icon" @click="cancelImport">Cancel</button>
          <button class="btn-icon" @click="confirmImport">Import</button>
        </div>
      </div>
    </div>
    <div v-if="showImportError" class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card">
        <div class="modal-title">Could not import</div>
        <div class="modal-body">{{ importErrorMessage }}</div>
        <div class="modal-actions">
          <button class="btn-icon" @click="closeImportError">OK</button>
        </div>
      </div>
    </div>
    <div v-if="showTemplates" class="modal-backdrop" role="dialog" aria-modal="true" @click.self="showTemplates = false">
      <div class="modal-card tpl-card">
        <div class="modal-title">Templates</div>
        <div class="tpl-save">
          <input type="text" v-model="tplName" placeholder="Name for the current label" @keydown.enter="saveCurrentTemplate" />
          <button class="btn-icon btn-primary" :disabled="!tplName.trim()" @click="saveCurrentTemplate">Save current</button>
        </div>
        <div v-if="tplError" class="print-warn">{{ tplError }}</div>
        <div v-if="prevDesign" class="tpl-recover">
          <span>An earlier autosaved design ({{ prevDesign.elements.length }} elements) was replaced.</span>
          <button class="btn-icon" @click="restorePrev">Restore it</button>
        </div>
        <div class="prop-section tpl-heading">Saved</div>
        <div v-if="!savedTemplates.length" class="batch-none">Nothing saved yet.</div>
        <div class="tpl-grid">
          <div v-for="t in savedTemplates" :key="t.id" class="tpl-item">
            <img v-if="t.thumb" :src="t.thumb" :alt="t.name" />
            <div class="tpl-name">{{ t.name }}</div>
            <div class="tpl-meta">{{ t.labelSize.replace("x", " × ") }} mm</div>
            <div class="tpl-actions">
              <button class="btn-icon" @click="loadTemplate(t)">Load</button>
              <button class="btn-icon" @click="removeTemplate(t)" title="Delete this template">Delete</button>
            </div>
          </div>
        </div>
        <div class="prop-section tpl-heading">Starters</div>
        <div class="tpl-grid">
          <div v-for="t in starters" :key="t.id" class="tpl-item">
            <div class="tpl-name">{{ t.name }}</div>
            <div class="tpl-meta">{{ t.labelSize.replace("x", " × ") }} mm</div>
            <div class="tpl-hint">{{ t.hint }}</div>
            <div class="tpl-actions">
              <button class="btn-icon" @click="loadTemplate(t)">Use</button>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-icon" @click="showTemplates = false">Close</button>
        </div>
      </div>
    </div>
    <div v-if="batchOpen" class="modal-backdrop" role="dialog" aria-modal="true" @click.self="batchOpen = false">
      <div class="modal-card batch-card">
        <div class="modal-title">Batch print</div>
        <div class="modal-body batch-sub">
          Write <code v-pre>{{name}}</code> in any text, barcode or QR value, then paste a table whose first row has the
          column names. Built in: <code v-pre>{{n}}</code> counter (<code v-pre>{{n:4}}</code> gives 0001),
          <code v-pre>{{date}}</code>, <code v-pre>{{time}}</code>.
        </div>
        <div class="batch-vars">
          <span v-if="!batchVars.names.length" class="batch-none">No variables in this label yet.</span>
          <span
            v-for="v in batchVars.names"
            :key="v"
            class="batch-chip"
            :class="{ missing: batchText.trim() && !batchHeaderSet.has(v.toLowerCase()) }"
          >{{ v }}</span>
        </div>
        <textarea
          v-model="batchText"
          class="batch-text"
          rows="6"
          spellcheck="false"
          placeholder="name;price&#10;Apple;1,20&#10;Pear;1,35"
        ></textarea>
        <div class="batch-opts">
          <label class="prop-field">
            <span class="prop-label">Counter starts at</span>
            <input type="number" min="0" v-model.number="batchStart" />
          </label>
          <label class="prop-field">
            <span class="prop-label">Copies of each</span>
            <input type="number" min="1" max="99" v-model.number="batchEach" />
          </label>
          <label v-if="!batchHasData" class="prop-field">
            <span class="prop-label">Labels (no table)</span>
            <input type="number" min="1" max="500" v-model.number="batchCount" />
          </label>
        </div>
        <div class="batch-preview-row">
          <div ref="batchPreviewHost" class="batch-preview"></div>
          <div class="batch-info">
            <div><strong>{{ batchTotal }}</strong> label{{ batchTotal === 1 ? "" : "s" }} to print<span v-if="batchHasData"> ({{ batchRows.length }} rows)</span></div>
            <div v-for="(p, i) in batchProblems" :key="i" class="print-warn">{{ p }}</div>
            <div v-if="batchTotal > 500" class="print-warn">Limit is 500 labels per run.</div>
            <div v-if="!canBatchPrint" class="batch-hint">Connect a printer to print.</div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-icon" @click="batchOpen = false">Close</button>
          <button class="btn-icon btn-primary" :disabled="!canBatchPrint || !batchTotal || batchTotal > 500 || batchProblems.length > 0" @click="startBatch">
            Print {{ batchTotal }} label{{ batchTotal === 1 ? "" : "s" }}
          </button>
        </div>
      </div>
    </div>
    <div v-if="showModes" class="modal-backdrop" role="dialog" aria-modal="true" @click.self="closeModes">
      <div class="modal-card modes-card">
        <div class="modes-head">
          <div>
            <div class="modal-title">Print modes</div>
            <div class="modal-body modes-sub">
              {{ modesKind === "lineart"
                ? "This looks like line art or text: the sharp modes usually print best."
                : modesKind === "photo"
                  ? "This looks like a photo: dithering modes keep the tones."
                  : "Rendering previews…" }}
              Previews are at the size it prints.
            </div>
          </div>
          <label class="prop-check">
            <input type="checkbox" v-model="form.imageInvert" @change="onModesInvert" />
            Invert
          </label>
        </div>
        <div class="modes-grid">
          <button
            v-for="m in modePreviews"
            :key="m.value"
            class="mode-card"
            :class="{ active: m.value === form.imageFilter }"
            @click="applyMode(m.value)"
          >
            <img :src="m.src" :alt="m.label" />
            <span class="mode-name">
              {{ m.label }}
              <span v-if="m.suggested" class="mode-badge">Suggested</span>
            </span>
            <span class="mode-hint">{{ m.hint }}</span>
          </button>
        </div>
        <div class="modal-actions">
          <button class="btn-icon" @click="closeModes">Close</button>
        </div>
      </div>
    </div>
    <div v-if="showResetConfirm" class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card">
        <div class="modal-title">Create new label?</div>
        <div class="modal-body">This will discard the current layout. Continue?</div>
        <div class="modal-actions">
          <button class="btn-icon" @click="cancelReset">Cancel</button>
          <button class="btn-icon" @click="confirmReset">Create</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, inject, nextTick, onMounted, reactive, ref, watch } from "vue";
import LabelEditor from "./LabelEditor.vue";
import { addCustomFont, customFonts } from "../lib/fonts.js";
import { nowInfo, parseTable } from "../lib/batch.js";
import { STARTERS, deleteTemplate, listTemplates, saveTemplate } from "../lib/templates.js";
import { normalizeForPrinter, renderPreviewCanvas } from "../lib/render.js";
import {
  Copy as IconCopy,
  Trash2 as IconTrash,
  Undo as IconUndo,
  Redo as IconRedo,
  ArrowUp as IconArrowUp,
  ArrowDown as IconArrowDown,
  Download as IconDownload,
  Upload as IconUpload,
  Plus as IconPlus,
} from "@respeak/lucide-motion-vue";
import { PrinterContextKey } from "../printerContext.js";

const context = inject(PrinterContextKey);
if (!context) throw new Error("Printer context is missing");

const { printThreshold, bitmap, labelSize, batchOpen, renderer, runJob, printer, printerStatus } = context;

const editorRef = ref(null);
const selected = ref(null);
const selectionCount = ref(0);
const showRulers = ref(localStorage.getItem("lxprint.rulers") !== "off");
watch(showRulers, (on) => localStorage.setItem("lxprint.rulers", on ? "on" : "off"));
const alignTo = (mode) => editorRef.value?.alignSelected(mode);
const spread = (axis) => editorRef.value?.distributeSelected(axis);
const layerInfo = ref("--");
const imageInput = ref(null);

// ---- Templates ---------------------------------------------------------------
const showTemplates = ref(false);
const savedTemplates = ref([]);
const starters = STARTERS;
const tplName = ref("");
const tplError = ref("");

const refreshTemplates = async () => {
  try {
    savedTemplates.value = await listTemplates();
  } catch (err) {
    tplError.value = `Could not read saved templates: ${err?.message || err}`;
  }
};

const prevDesign = ref(null);
const readPrev = () => {
  try {
    const raw = localStorage.getItem("lxprint.design.v1.prev");
    const d = raw ? JSON.parse(raw) : null;
    prevDesign.value = d?.elements?.length ? d : null;
  } catch {
    prevDesign.value = null;
  }
};

const restorePrev = async () => {
  if (!prevDesign.value) return;
  await loadTemplate({ labelSize: prevDesign.value.labelSize || "48x30", elements: prevDesign.value.elements });
  localStorage.removeItem("lxprint.design.v1.prev");
  prevDesign.value = null;
};

const openTemplates = async () => {
  readPrev();
  tplError.value = "";
  showTemplates.value = true;
  await refreshTemplates();
};

const makeThumb = () => {
  const img = bitmap.value;
  if (!img) return "";
  const src = document.createElement("canvas");
  src.width = img.width;
  src.height = img.height;
  src.getContext("2d").putImageData(img, 0, 0);
  const scale = 140 / img.width;
  const out = document.createElement("canvas");
  out.width = 140;
  out.height = Math.max(1, Math.round(img.height * scale));
  out.getContext("2d").drawImage(src, 0, 0, out.width, out.height);
  return out.toDataURL("image/png");
};

const saveCurrentTemplate = async () => {
  const name = tplName.value.trim();
  if (!name) return;
  try {
    const existing = savedTemplates.value.find((t) => t.name.toLowerCase() === name.toLowerCase());
    await saveTemplate({
      id: existing?.id,
      name,
      labelSize: labelSize.value,
      elements: editorRef.value?.exportLayout() || [],
      thumb: makeThumb(),
    });
    tplName.value = "";
    tplError.value = "";
    await refreshTemplates();
  } catch (err) {
    tplError.value = `Could not save: ${err?.message || err}`;
  }
};

const loadTemplate = async (t) => {
  labelSize.value = t.labelSize;
  await nextTick();
  // Deep copy so editing the loaded label never changes the stored template.
  editorRef.value?.importLayout(JSON.parse(JSON.stringify(t.elements)));
  showTemplates.value = false;
};

const removeTemplate = async (t) => {
  try {
    await deleteTemplate(t.id);
    await refreshTemplates();
  } catch (err) {
    tplError.value = `Could not delete: ${err?.message || err}`;
  }
};

// ---- Batch printing ----------------------------------------------------------
const batchText = ref("");
const batchStart = ref(1);
const batchEach = ref(1);
const batchCount = ref(10);
const batchVars = ref({ names: [], usesBuiltin: false });
const batchPreviewHost = ref(null);
const batchProblems = ref([]);

const batchTable = computed(() => parseTable(batchText.value));
const batchRows = computed(() => batchTable.value.rows);
const batchHeaderSet = computed(() => new Set(batchTable.value.headers.map((h) => h.toLowerCase())));
const batchHasData = computed(() => batchRows.value.length > 0);
const batchEachN = computed(() => Math.max(1, Math.min(99, Math.round(batchEach.value) || 1)));
const batchLabels = computed(() =>
  batchHasData.value ? batchRows.value.length : Math.max(0, Math.round(batchCount.value) || 0),
);
const batchTotal = computed(() => batchLabels.value * batchEachN.value);
const canBatchPrint = computed(
  () => !!printer.value && ["connected", "standby"].includes(printerStatus.state),
);

const rowAt = (i) => (batchHasData.value ? batchRows.value[i] : {});
const infoAt = (i) => nowInfo((Number.isFinite(batchStart.value) ? batchStart.value : 1) + i);

let batchTimer;
const refreshBatch = () => {
  clearTimeout(batchTimer);
  batchTimer = setTimeout(async () => {
    const r = renderer.value;
    if (!batchOpen.value || !r) return;
    batchVars.value = r.variablesInUse();
    const problems = [];
    const missing = batchHasData.value
      ? batchVars.value.names.filter((v) => !batchHeaderSet.value.has(v.toLowerCase()))
      : [];
    if (missing.length) problems.push(`Column missing in the table: ${missing.join(", ")}`);
    if (!batchHasData.value && batchVars.value.names.length) {
      problems.push("This label uses variables. Paste a table with their columns.");
    }
    const seen = new Set();
    for (let i = 0; i < batchLabels.value && seen.size < 5; i++) {
      for (const p of r.checkRow(rowAt(i), infoAt(i))) {
        const msg = `Row ${i + 1}: ${p}`;
        if (!seen.has(msg)) seen.add(msg);
      }
    }
    problems.push(...seen);
    batchProblems.value = problems;
    if (batchPreviewHost.value && batchLabels.value > 0) {
      const img = await r.renderRow(rowAt(0), infoAt(0));
      const canvas = renderPreviewCanvas(img, printer.value?.driverName || "lx");
      canvas.className = "preview-canvas";
      batchPreviewHost.value.replaceChildren(canvas);
    } else batchPreviewHost.value?.replaceChildren();
  }, 200);
};

watch([batchOpen, batchText, batchStart, batchEach, batchCount], refreshBatch);

const startBatch = () => {
  const r = renderer.value;
  if (!r || !canBatchPrint.value) return;
  const each = batchEachN.value;
  const driver = printer.value?.driverName;
  batchOpen.value = false;
  runJob(batchTotal.value, async (i) => {
    const rowIndex = Math.floor(i / each);
    const img = await r.renderRow(rowAt(rowIndex), infoAt(rowIndex));
    return normalizeForPrinter(img, driver);
  });
};
const fontInput = ref(null);

const onFontPicked = async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  try {
    const entry = await addCustomFont(file);
    form.fontFamily = entry.family;
    applyForm();
  } catch (err) {
    importErrorMessage.value = `That file is not a usable font: ${err?.message || err}`;
    showImportError.value = true;
  }
};
const jsonInput = ref(null);
const lastDim = ref("width");
const showImportConfirm = ref(false);
const showImportError = ref(false);
const importErrorMessage = ref("");
const pendingImportElements = ref(null);
const pendingImportLabelSize = ref(null);
const showResetConfirm = ref(false);
const imageFilterDefault = ref("threshold");
const zoom = ref(1);

const toneOptions = [
  { value: "#000000", label: "Black" },
  { value: "#ffffff", label: "White" },
  { value: "#f0f0f0", label: "94%" },
  { value: "#e0e0e0", label: "87%" },
  { value: "#c0c0c0", label: "75%" },
  { value: "#a0a0a0", label: "62%" },
  { value: "#808080", label: "50%" },
  { value: "#606060", label: "37%" },
  { value: "#404040", label: "25%" },
  { value: "#2e2e2e", label: "12%" },
  { value: "#1a1a1a", label: "6%" },
];

const imageFilterOptions = [
  { value: "threshold", label: "Threshold" },
  { value: "bayer", label: "Bayer 4x4" },
  { value: "bayer8", label: "Bayer 8x8" },
  { value: "bluenoise", label: "Blue noise 8x8" },
  { value: "halftone", label: "Halftone 4x4" },
  { value: "noise", label: "Noise dither" },
  { value: "floyd", label: "Floyd-Steinberg" },
  { value: "atkinson", label: "Atkinson" },
  { value: "jjn", label: "Jarvis-Judice-Ninke" },
  { value: "stucki", label: "Stucki" },
  { value: "burkes", label: "Burkes" },
  { value: "sierra", label: "Sierra" },
  { value: "sierra2", label: "Sierra 2" },
  { value: "sierraLite", label: "Sierra Lite" },
  { value: "sauvola", label: "Sauvola" },
  { value: "niblack", label: "Niblack" },
  { value: "otsu", label: "Otsu" },
];

const form = reactive({
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  rotation: 0,
  text: "",
  fontFamily: "sans-serif",
  fontSize: 24,
  bold: false,
  italic: false,
  underline: false,
  noWrap: false,
  clip: false,
  autoFit: false,
  align: "left",
  verticalAlign: "top",
  fill: "#000000",
  bgFill: "transparent",
  stroke: "#000000",
  strokeWidth: 0,
  cornerRadius: 0,
  lockAspect: true,
  imageScale: 100,
  imageFilter: "threshold",
  imageBrightness: 0,
  imageInvert: false,
  barcodeType: "CODE128",
  barcodeValue: "123456789012",
  qrValue: "https://example.com",
  qrEcLevel: "M",
});

const zoomLabel = computed(() => `${Math.round(zoom.value * 100)}%`);

const dotsPerMm = 8;
const labelSizes = Array.from({ length: 9 }, (_, idx) => {
  const height = (idx + 2) * 10;
  return { value: `48x${height}`, label: `48x${height}mm`, w: 48, h: height };
});

const selectedSize = computed(() => {
  return labelSizes.find((opt) => opt.value === labelSize.value) || labelSizes[0];
});

const labelWidthPx = computed(() => Math.round(selectedSize.value.w * dotsPerMm));
const labelHeightPx = computed(() => Math.round(selectedSize.value.h * dotsPerMm));

const syncForm = (item) => {
  if (!item) return;
  form.x = Math.round(item.x || 0);
  form.y = Math.round(item.y || 0);
  form.width = Math.round(item.width || 0);
  form.height = Math.round(item.height || 0);
  form.rotation = Math.round(item.rotation || 0);
  form.text = item.text || "";
  form.fontFamily = item.fontFamily || "Roboto, sans-serif";
  form.fontSize = item.fontSize || 24;
  form.bold = !!item.bold;
  form.italic = !!item.italic;
  form.underline = !!item.underline;
  form.noWrap = !!item.noWrap;
  form.clip = !!item.clip;
  form.autoFit = !!item.autoFit;
  form.align = item.align || "left";
  form.verticalAlign = item.verticalAlign || "top";
  form.fill = item.fill || "#000000";
  form.bgFill = item.bgFill || "transparent";
  form.stroke = item.stroke || "#000000";
  form.strokeWidth = item.strokeWidth || 0;
  form.cornerRadius = item.cornerRadius || 0;
  form.lockAspect = item.lockAspect !== false;
  if (item.type === "image") {
    if (item.naturalWidth) {
      form.imageScale = Math.round((item.width / item.naturalWidth) * 100);
    } else {
      form.imageScale = 100;
    }
    form.imageFilter = item.imageFilter || imageFilterDefault.value;
    form.imageBrightness = Number.isFinite(item.imageBrightness) ? item.imageBrightness : 0;
    form.imageInvert = !!item.imageInvert;
  } else {
    form.imageScale = 100;
  }
  form.barcodeType = item.barcodeType || "CODE128";
  form.barcodeValue = item.barcodeValue || "123456789012";
  form.qrValue = item.qrValue || "https://example.com";
  form.qrEcLevel = item.qrEcLevel || "M";
};

const applyForm = () => {
  if (!selected.value) return;
  const minSize = selected.value.type === "line" ? 0 : 10;
  const minWidth = selected.value.type === "line" ? 1 : 10;
  const updates = {
    x: form.x,
    y: form.y,
    width: Math.max(minWidth, form.width),
    height: Math.max(minSize, form.height),
    rotation: form.rotation,
  };

  if (selected.value.type === "text") {
    Object.assign(updates, {
      text: form.text,
      fontFamily: form.fontFamily,
      fontSize: form.fontSize,
      bold: form.bold,
      italic: form.italic,
      underline: form.underline,
      noWrap: form.noWrap,
      clip: form.clip,
      autoFit: form.autoFit,
      align: form.align,
      verticalAlign: form.verticalAlign,
      fill: form.fill,
      bgFill: form.bgFill,
    });
  } else if (selected.value.type === "image") {
    Object.assign(updates, {
      lockAspect: form.lockAspect,
    });
  } else if (selected.value.type === "barcode") {
    Object.assign(updates, {
      barcodeType: form.barcodeType,
      barcodeValue: form.barcodeValue,
    });
  } else if (selected.value.type === "qrcode") {
    Object.assign(updates, {
      qrValue: form.qrValue,
      qrEcLevel: form.qrEcLevel,
    });
  } else {
    Object.assign(updates, {
      fill: form.fill,
      stroke: form.stroke,
      strokeWidth: form.strokeWidth,
    });
    if (selected.value.type === "rect") {
      updates.cornerRadius = form.cornerRadius;
    }
  }

  if (selected.value.type === "image" && form.lockAspect && selected.value.aspect) {
    if (lastDim.value === "width") {
      updates.height = Math.round(updates.width / selected.value.aspect);
      form.height = updates.height;
    } else {
      updates.width = Math.round(updates.height * selected.value.aspect);
      form.width = updates.width;
    }
  }

  if (selected.value.type === "qrcode") {
    // QR codes are square: keep whichever dimension the user last edited.
    const side = lastDim.value === "height" ? updates.height : updates.width;
    updates.width = side;
    updates.height = side;
    form.width = side;
    form.height = side;
  }

  editorRef.value?.updateSelected(updates);
};


const zoomOut = () => {
  zoom.value = Math.max(0.5, Math.round((zoom.value - 0.1) * 10) / 10);
};

const zoomIn = () => {
  zoom.value = Math.min(2, Math.round((zoom.value + 0.1) * 10) / 10);
};

const resetZoom = () => {
  zoom.value = 1;
};

const toggleStyle = (key) => {
  form[key] = !form[key];
  applyForm();
};

const toggleTextOption = (key) => {
  form[key] = !form[key];
  applyForm();
};

const setAlign = (value) => {
  form.align = value;
  applyForm();
};

const setVAlign = (value) => {
  form.verticalAlign = value;
  applyForm();
};

const onScaleInput = () => {
  if (!selected.value || selected.value.type !== "image") return;
  if (!selected.value.naturalWidth || !selected.value.naturalHeight) return;
  const scale = Math.max(10, form.imageScale) / 100;
  const width = Math.round(selected.value.naturalWidth * scale);
  const height = Math.round(selected.value.naturalHeight * scale);
  form.width = width;
  form.height = height;
  editorRef.value?.updateSelected({ width, height });
};

const fitToLabel = (mode) => {
  if (!selected.value || selected.value.type !== "image") return;
  if (!selected.value.naturalWidth || !selected.value.naturalHeight) return;
  const labelW = labelWidthPx.value;
  const labelH = labelHeightPx.value;
  const imgW = selected.value.naturalWidth;
  const imgH = selected.value.naturalHeight;
  let scale = 1;

  if (mode === "contain") {
    scale = Math.min(labelW / imgW, labelH / imgH);
  } else if (mode === "cover") {
    scale = Math.max(labelW / imgW, labelH / imgH);
  } else if (mode === "original") {
    scale = 1;
  }

  form.imageScale = Math.round(scale * 100);
  applyForm();
};

const onWidthInput = () => {
  lastDim.value = "width";
  applyForm();
};

const onHeightInput = () => {
  lastDim.value = "height";
  applyForm();
};

const onSelectionChange = (payload) => {
  selectionCount.value = payload ? payload.count || 1 : 0;
  if (!payload) {
    selected.value = null;
    layerInfo.value = "--";
    return;
  }
  selected.value = payload.item;
  layerInfo.value = `${payload.index} / ${payload.total}`;
  syncForm(payload.item);
};

watch(selected, (item) => {
  if (item) syncForm(item);
});

const setBitmap = (x) => {
  bitmap.value = x;
};

const addText = () => editorRef.value?.addText();
const addRect = () => editorRef.value?.addRect();
const addEllipse = () => editorRef.value?.addEllipse();
const addLine = () => editorRef.value?.addLine();
const addBarcode = () => editorRef.value?.addBarcode();
const addQrcode = () => editorRef.value?.addQrcode();
const deleteSelected = () => editorRef.value?.deleteSelected();
const duplicateSelected = () => editorRef.value?.duplicateSelected();
const raiseSelected = () => editorRef.value?.raiseSelected();
const lowerSelected = () => editorRef.value?.lowerSelected();
const undo = () => editorRef.value?.undo();
const redo = () => editorRef.value?.redo();

const addImage = () => imageInput.value?.click();
const importJson = () => jsonInput.value?.click();

const exportJson = () => {
  const payload = {
    version: 1,
    labelSize: labelSize.value,
    elements: editorRef.value?.exportLayout() || [],
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(
    now.getHours(),
  )}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  link.download = `label_${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// --- Autosave to the browser (survives refresh) ----------------------------
const STORAGE_KEY = "lxprint.design.v1";
let autosaveTimer = null;
let restored = false;
let restoreFailed = false;

const PREV_KEY = "lxprint.design.v1.prev";
const isBlankDesign = (d) =>
  !d?.elements?.length ||
  (d.elements.length === 1 && d.elements[0].type === "text" && d.elements[0].text === "New Text");

const persistDesign = () => {
  if (!restored) return; // don't overwrite the saved design before we load it
  try {
    const payload = {
      version: 1,
      labelSize: labelSize.value,
      elements: editorRef.value?.exportLayout() || [],
    };
    const raw = JSON.stringify(payload);
    // Safety net: if autosave is about to replace a real design with a smaller
    // or blank one, keep the old one so it can be recovered from Templates.
    const prevRaw = localStorage.getItem(STORAGE_KEY);
    if (prevRaw && prevRaw !== raw) {
      try {
        const prev = JSON.parse(prevRaw);
        const shrank = (prev.elements?.length || 0) > payload.elements.length;
        if (!isBlankDesign(prev) && (shrank || isBlankDesign(payload))) {
          localStorage.setItem(PREV_KEY, prevRaw);
        }
      } catch {
        /* unreadable previous value: nothing to keep */
      }
    }
    localStorage.setItem(STORAGE_KEY, raw);
  } catch (err) {
    console.warn("Autosave failed", err);
  }
};

const scheduleAutosave = () => {
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(persistDesign, 400);
};

watch(labelSize, scheduleAutosave);

onMounted(() => {
  renderer.value = {
    variablesInUse: () => editorRef.value.variablesInUse(),
    checkRow: (row, info) => editorRef.value.checkRow(row, info),
    renderRow: (row, info) => editorRef.value.renderRow(row, info),
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data?.labelSize) labelSize.value = data.labelSize;
      if (Array.isArray(data?.elements) && data.elements.length) {
        editorRef.value?.importLayout(data.elements);
      }
    }
  } catch (err) {
    console.warn("Failed to restore saved design", err);
    restoreFailed = true;
    importErrorMessage.value =
      "Your saved design could not be read. Autosave is paused so it is not overwritten; export or reload to retry.";
    showImportError.value = true;
  } finally {
    restored = !restoreFailed;
  }
});

const onImagePicked = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    const src = reader.result;
    if (typeof src === "string") {
      const filter = imageFilterDefault.value;
      const natural = await imageSize(src);
      const scale = Math.min(
        labelWidthPx.value / natural.width,
        labelHeightPx.value / natural.height,
      );
      const size = {
        width: Math.max(10, Math.round(natural.width * scale)),
        height: Math.max(10, Math.round(natural.height * scale)),
      };
      // Convert at the size it will print, so what you see is what comes out.
      const result = await convertToBw(src, filter, printThreshold.value, 0, {
        targetWidth: size.width,
        targetHeight: size.height,
      });
      editorRef.value?.addImage({
        src: result.src,
        originalSrc: src,
        imageFilter: filter,
        imageBrightness: 0,
        imageInvert: false,
        ...size,
      });
    }
  };
  reader.readAsDataURL(file);
  event.target.value = "";
};

const onJsonPicked = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || ""));
      const payload = Array.isArray(data) ? { elements: data } : data;
      if (!payload.elements) {
        throw new Error("JSON must contain an elements array.");
      }
      pendingImportElements.value = payload.elements;
      pendingImportLabelSize.value = payload.labelSize || null;
      showImportConfirm.value = true;
    } catch (err) {
      console.error("Invalid JSON import", err);
      importErrorMessage.value = "Invalid JSON file. Please check the format and try again.";
      showImportError.value = true;
    }
  };
  reader.readAsText(file);
  event.target.value = "";
};

const confirmImport = () => {
  if (pendingImportLabelSize.value) labelSize.value = pendingImportLabelSize.value;
  if (pendingImportElements.value) editorRef.value?.importLayout(pendingImportElements.value);
  pendingImportElements.value = null;
  pendingImportLabelSize.value = null;
  showImportConfirm.value = false;
};

const cancelImport = () => {
  pendingImportElements.value = null;
  pendingImportLabelSize.value = null;
  showImportConfirm.value = false;
};

const closeImportError = () => {
  showImportError.value = false;
  importErrorMessage.value = "";
};

const requestReset = () => {
  showResetConfirm.value = true;
};

const confirmReset = () => {
  labelSize.value = "48x30";
  editorRef.value?.resetLayout();
  showResetConfirm.value = false;
};

const cancelReset = () => {
  showResetConfirm.value = false;
};

const clampByte = (value) => Math.max(0, Math.min(255, value));

const buildIntegral = (lum, w, h) => {
  const stride = w + 1;
  const size = stride * (h + 1);
  const sum = new Float32Array(size);
  const sumSq = new Float32Array(size);
  for (let y = 1; y <= h; y++) {
    let rowSum = 0;
    let rowSumSq = 0;
    for (let x = 1; x <= w; x++) {
      const v = lum[(y - 1) * w + (x - 1)];
      rowSum += v;
      rowSumSq += v * v;
      const idx = y * stride + x;
      sum[idx] = sum[idx - stride] + rowSum;
      sumSq[idx] = sumSq[idx - stride] + rowSumSq;
    }
  }
  return { sum, sumSq, stride };
};

const getWindowStats = (sum, sumSq, stride, w, h, x, y, radius) => {
  const x0 = Math.max(0, x - radius);
  const y0 = Math.max(0, y - radius);
  const x1 = Math.min(w - 1, x + radius);
  const y1 = Math.min(h - 1, y + radius);
  const idx = (xx, yy) => yy * stride + xx;
  const area = (x1 - x0 + 1) * (y1 - y0 + 1);
  const s =
    sum[idx(x1 + 1, y1 + 1)] -
    sum[idx(x0, y1 + 1)] -
    sum[idx(x1 + 1, y0)] +
    sum[idx(x0, y0)];
  const s2 =
    sumSq[idx(x1 + 1, y1 + 1)] -
    sumSq[idx(x0, y1 + 1)] -
    sumSq[idx(x1 + 1, y0)] +
    sumSq[idx(x0, y0)];
  const mean = s / area;
  const variance = s2 / area - mean * mean;
  const std = Math.sqrt(Math.max(0, variance));
  return { mean, std };
};

const applyThresholdToPixels = (pixels, lum, threshold) => {
  for (let i = 0; i < lum.length; i++) {
    const bw = lum[i] < threshold ? 0 : 255;
    const p = i * 4;
    pixels[p] = bw;
    pixels[p + 1] = bw;
    pixels[p + 2] = bw;
  }
};

const orderedDither = (pixels, lum, w, h, matrix, threshold) => {
  const size = matrix.length;
  const scale = 255 / (size * size);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const t = (matrix[y % size][x % size] + 0.5) * scale;
      const bw = lum[idx] + (t - 128) < threshold ? 0 : 255;
      const p = idx * 4;
      pixels[p] = bw;
      pixels[p + 1] = bw;
      pixels[p + 2] = bw;
    }
  }
};

const errorDiffuse = (pixels, lum, w, h, kernel, threshold) => {
  const buf = new Float32Array(lum);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const oldVal = buf[idx];
      const newVal = oldVal < threshold ? 0 : 255;
      const err = oldVal - newVal;
      buf[idx] = newVal;
      for (const [dx, dy, weight] of kernel.weights) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        buf[ny * w + nx] += (err * weight) / kernel.divisor;
      }
    }
  }
  for (let i = 0; i < buf.length; i++) {
    const bw = buf[i] < 128 ? 0 : 255;
    const p = i * 4;
    pixels[p] = bw;
    pixels[p + 1] = bw;
    pixels[p + 2] = bw;
  }
};

const adaptiveThreshold = (pixels, lum, w, h, threshold, method) => {
  const { sum, sumSq, stride } = buildIntegral(lum, w, h);
  const radius = 7;
  const thrOffset = threshold - 128;
  const R = 128;
  const k = method === "niblack" ? -0.2 : 0.34;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const { mean, std } = getWindowStats(sum, sumSq, stride, w, h, x, y, radius);
      let t = mean;
      if (method === "niblack") {
        t = mean + k * std;
      } else {
        t = mean * (1 + k * (std / R - 1));
      }
      t += thrOffset;
      const bw = lum[idx] < t ? 0 : 255;
      const p = idx * 4;
      pixels[p] = bw;
      pixels[p + 1] = bw;
      pixels[p + 2] = bw;
    }
  }
};

const otsuThreshold = (lum) => {
  const hist = new Uint32Array(256);
  for (let i = 0; i < lum.length; i++) {
    hist[clampByte(Math.round(lum[i]))] += 1;
  }
  const total = lum.length;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sumB = 0;
  let wB = 0;
  let maxVar = -1;
  let threshold = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const varBetween = wB * wF * (mB - mF) * (mB - mF);
    if (varBetween > maxVar) {
      maxVar = varBetween;
      threshold = t;
    }
  }
  return threshold;
};

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const HALFTONE4 = [
  [12, 5, 6, 13],
  [4, 0, 1, 7],
  [11, 3, 2, 8],
  [15, 10, 9, 14],
];

const BAYER8 = [
  [0, 48, 12, 60, 3, 51, 15, 63],
  [32, 16, 44, 28, 35, 19, 47, 31],
  [8, 56, 4, 52, 11, 59, 7, 55],
  [40, 24, 36, 20, 43, 27, 39, 23],
  [2, 50, 14, 62, 1, 49, 13, 61],
  [34, 18, 46, 30, 33, 17, 45, 29],
  [10, 58, 6, 54, 9, 57, 5, 53],
  [42, 26, 38, 22, 41, 25, 37, 21],
];

const BLUE_NOISE8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

const KERNEL_FLOYD = {
  divisor: 16,
  weights: [
    [1, 0, 7],
    [-1, 1, 3],
    [0, 1, 5],
    [1, 1, 1],
  ],
};

const KERNEL_ATKINSON = {
  divisor: 8,
  weights: [
    [1, 0, 1],
    [2, 0, 1],
    [-1, 1, 1],
    [0, 1, 1],
    [1, 1, 1],
    [0, 2, 1],
  ],
};

const KERNEL_JJN = {
  divisor: 48,
  weights: [
    [1, 0, 7],
    [2, 0, 5],
    [-2, 1, 3],
    [-1, 1, 5],
    [0, 1, 7],
    [1, 1, 5],
    [2, 1, 3],
    [-2, 2, 1],
    [-1, 2, 3],
    [0, 2, 5],
    [1, 2, 3],
    [2, 2, 1],
  ],
};

const KERNEL_STUCKI = {
  divisor: 42,
  weights: [
    [1, 0, 8],
    [2, 0, 4],
    [-2, 1, 2],
    [-1, 1, 4],
    [0, 1, 8],
    [1, 1, 4],
    [2, 1, 2],
    [-2, 2, 1],
    [-1, 2, 2],
    [0, 2, 4],
    [1, 2, 2],
    [2, 2, 1],
  ],
};

const KERNEL_BURKES = {
  divisor: 32,
  weights: [
    [1, 0, 8],
    [2, 0, 4],
    [-2, 1, 2],
    [-1, 1, 4],
    [0, 1, 8],
    [1, 1, 4],
    [2, 1, 2],
  ],
};

const KERNEL_SIERRA = {
  divisor: 32,
  weights: [
    [1, 0, 5],
    [2, 0, 3],
    [-2, 1, 2],
    [-1, 1, 4],
    [0, 1, 5],
    [1, 1, 4],
    [2, 1, 2],
    [-1, 2, 2],
    [0, 2, 3],
    [1, 2, 2],
  ],
};

const KERNEL_SIERRA2 = {
  divisor: 16,
  weights: [
    [1, 0, 4],
    [2, 0, 3],
    [-2, 1, 1],
    [-1, 1, 2],
    [0, 1, 3],
    [1, 1, 2],
    [2, 1, 1],
  ],
};

const KERNEL_SIERRA_LITE = {
  divisor: 4,
  weights: [
    [1, 0, 2],
    [-1, 1, 1],
    [0, 1, 1],
  ],
};

// Small seeded PRNG so "Noise dither" gives the same result every time.
const seededRandom = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const imageSize = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({
        width: img.naturalWidth || img.width || 1,
        height: img.naturalHeight || img.height || 1,
      });
    img.onerror = () => resolve({ width: 1, height: 1 });
    img.src = src;
  });

// opts: { invert, targetWidth, targetHeight }. With a target size the image is
// resampled to it BEFORE dithering, so every dot is a real printed dot.
const convertToBw = (src, filter, threshold, brightness, opts = {}) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const naturalW = img.naturalWidth || img.width || 1;
      const naturalH = img.naturalHeight || img.height || 1;
      canvas.width = Math.max(1, Math.round(opts.targetWidth || naturalW));
      canvas.height = Math.max(1, Math.round(opts.targetHeight || naturalH));
      const sourceWidth = canvas.width;
      const sourceHeight = canvas.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({ src, width: sourceWidth, height: sourceHeight });
        return;
      }
      // Transparent areas print as white, not black.
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const pixels = data.data;
      const lum = new Float32Array(w * h);
      const bright = Number.isFinite(brightness) ? brightness : 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        lum[i / 4] = clampByte((opts.invert ? 255 - y : y) + bright);
      }

      const thr = clampByte(Number.isFinite(threshold) ? threshold : 128);
      if (filter === "floyd") {
        errorDiffuse(pixels, lum, w, h, KERNEL_FLOYD, thr);
      } else if (filter === "atkinson") {
        errorDiffuse(pixels, lum, w, h, KERNEL_ATKINSON, thr);
      } else if (filter === "jjn") {
        errorDiffuse(pixels, lum, w, h, KERNEL_JJN, thr);
      } else if (filter === "stucki") {
        errorDiffuse(pixels, lum, w, h, KERNEL_STUCKI, thr);
      } else if (filter === "burkes") {
        errorDiffuse(pixels, lum, w, h, KERNEL_BURKES, thr);
      } else if (filter === "sierra") {
        errorDiffuse(pixels, lum, w, h, KERNEL_SIERRA, thr);
      } else if (filter === "sierra2") {
        errorDiffuse(pixels, lum, w, h, KERNEL_SIERRA2, thr);
      } else if (filter === "sierraLite") {
        errorDiffuse(pixels, lum, w, h, KERNEL_SIERRA_LITE, thr);
      } else if (filter === "bayer") {
        orderedDither(pixels, lum, w, h, BAYER4, thr);
      } else if (filter === "bayer8") {
        orderedDither(pixels, lum, w, h, BAYER8, thr);
      } else if (filter === "bluenoise") {
        orderedDither(pixels, lum, w, h, BLUE_NOISE8, thr);
      } else if (filter === "halftone") {
        orderedDither(pixels, lum, w, h, HALFTONE4, thr);
      } else if (filter === "noise") {
        const rand = seededRandom(1337);
        for (let i = 0; i < lum.length; i++) {
          const jitter = (rand() * 2 - 1) * 32;
          const bw = lum[i] + jitter < thr ? 0 : 255;
          const p = i * 4;
          pixels[p] = bw;
          pixels[p + 1] = bw;
          pixels[p + 2] = bw;
        }
      } else if (filter === "sauvola") {
        adaptiveThreshold(pixels, lum, w, h, thr, "sauvola");
      } else if (filter === "niblack") {
        adaptiveThreshold(pixels, lum, w, h, thr, "niblack");
      } else if (filter === "otsu") {
        const t = clampByte(otsuThreshold(lum) + (thr - 128));
        applyThresholdToPixels(pixels, lum, t);
      } else {
        applyThresholdToPixels(pixels, lum, thr);
      }
      ctx.putImageData(data, 0, 0);
      resolve({ src: canvas.toDataURL("image/png"), width: sourceWidth, height: sourceHeight });
    };
    img.onerror = () => resolve({ src, width: 1, height: 1 });
    img.src = src;
  });

const onImageFilterChange = async () => {
  if (!selected.value || selected.value.type !== "image") return;
  const item = editorRef.value?.getSelected();
  if (!item) return;
  const filter = form.imageFilter;
  const brightness = Number.isFinite(form.imageBrightness) ? form.imageBrightness : 0;
  const originalSrc = item.originalSrc || item.src;
  const invert = !!form.imageInvert;
  const result = await convertToBw(originalSrc, filter, printThreshold.value, brightness, {
    invert,
    targetWidth: Math.round(item.width),
    targetHeight: Math.round(item.height),
  });
  const bwSrc = result.src;
  editorRef.value?.updateSelected({
    src: bwSrc,
    originalSrc,
    imageFilter: filter,
    imageBrightness: brightness,
    imageInvert: invert,
  });
};

// ---- Compare print modes ---------------------------------------------------
const modeHints = {
  threshold: "Hard black or white. Logos, text, line art.",
  otsu: "Threshold picked from the image. Scans, documents.",
  sauvola: "Adapts to uneven light. Photos of paper.",
  niblack: "Local threshold, noisy on flat areas.",
  floyd: "Smooth tones. Photos.",
  atkinson: "Keeps contrast, lighter shadows. Photos.",
  jjn: "Very smooth, soft grain.",
  stucki: "Smooth and sharp.",
  burkes: "Fast, fine grain.",
  sierra: "Smooth, close to Floyd.",
  sierra2: "A lighter Sierra.",
  sierraLite: "Fastest, coarser grain.",
  bayer: "Regular pattern, 4x4. Flat graphics.",
  bayer8: "Regular pattern, 8x8. More tones.",
  bluenoise: "Even grain without lines. Photos.",
  halftone: "Dot screen, like newsprint.",
  noise: "Random grain, fixed seed.",
};

const showModes = ref(false);
const modesKind = ref("");
const modePreviews = ref([]);

// Line art has almost only dark and light pixels; photos have many mid-tones.
const detectImageKind = async (src) => {
  const { width, height } = await imageSize(src);
  const scale = Math.min(1, 160 / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const img = new Image();
  await new Promise((resolve) => {
    img.onload = resolve;
    img.onerror = resolve;
    img.src = src;
  });
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  let mid = 0;
  for (let i = 0; i < px.length; i += 4) {
    const y = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
    if (y > 50 && y < 205) mid++;
  }
  return mid / (px.length / 4) < 0.2 ? "lineart" : "photo";
};

const suggestedModes = {
  lineart: ["threshold", "otsu", "sauvola"],
  photo: ["floyd", "atkinson", "bluenoise"],
};

const refreshModePreviews = async () => {
  const item = editorRef.value?.getSelected();
  if (!item) return;
  const originalSrc = item.originalSrc || item.src;
  const brightness = Number.isFinite(form.imageBrightness) ? form.imageBrightness : 0;
  const opts = {
    invert: !!form.imageInvert,
    targetWidth: Math.round(item.width),
    targetHeight: Math.round(item.height),
  };
  if (!modesKind.value) modesKind.value = await detectImageKind(originalSrc);
  const suggested = suggestedModes[modesKind.value] || [];
  const out = [];
  for (const opt of imageFilterOptions) {
    const r = await convertToBw(originalSrc, opt.value, printThreshold.value, brightness, opts);
    out.push({
      value: opt.value,
      label: opt.label,
      hint: modeHints[opt.value] || "",
      suggested: suggested.includes(opt.value),
      src: r.src,
    });
    if (!showModes.value) return; // closed while rendering
  }
  modePreviews.value = out;
};

const openModeCompare = async () => {
  if (!selected.value || selected.value.type !== "image") return;
  modesKind.value = "";
  modePreviews.value = [];
  showModes.value = true;
  await refreshModePreviews();
};

const closeModes = () => {
  showModes.value = false;
};

const applyMode = async (value) => {
  form.imageFilter = value;
  await onImageFilterChange();
  showModes.value = false;
};

const onModesInvert = async () => {
  await onImageFilterChange();
  await refreshModePreviews();
};
</script>
