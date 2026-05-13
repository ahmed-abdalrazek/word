(() => {
  'use strict';

  const DAY_OPTIONS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const PRODUCT_TYPES = ['بنزين 91', 'بنزين 95', 'ديزل', 'كيروسين', 'غاز بترولي مسال', 'زيوت/شحوم', 'مادة أخرى'];
  const USAGE_TYPES = ['تجاري', 'صناعي', 'تشغيلي', 'خدمي', 'أخرى'];
  const MEASUREMENT_METHODS = ['عداد', 'مسطرة', 'قراءة نظامية', 'تقديري', 'أخرى'];
  const SAMPLE_AREAS = ['فوهة التعبئة', 'الخزان', 'الخط الناقل', 'صهريج النقل', 'أخرى'];
  const PACK_SIZE_CHOICES = ['1 لتر', '250 مل', '500 مل', '1 جالون', '500 جرام'];

  const DEMO_FORM_DATA = {
    refNumber: '1234567890123',
    visitDate: '2026-05-13',
    visitTime: '10:30',
    region: 'الشرقية',
    city: 'الدمام',
    district: 'حي الشاطئ',
    street: 'شارع الملك عبدالعزيز',
    coordinates: '26.4285, 50.0888',
    facilityName: 'شركة الاختبار الوطنية',
    facilityUnifiedNo: '1234567890',
    crStatus: 'سارٍ',
    facilityType: 'شركة',
    idType: 'هوية وطنية',
    repName: 'أحمد محمد',
    repCivilId: '1020304050',
    repPhone: '0500000000',
    repTitle: 'مدير التشغيل',
    repAuthority: 'تفويض داخلي',
    totalSources: '1',
    sampledSourceNos: '1',
    ownerTitle: 'صاحب المنشأة',
    ownerName: 'سلمان علي',
    ownerId: '1098765432',
    inspector1Name: 'خالد عبدالله',
    inspector1Id: '1002003004',
    inspector2Name: 'ناصر حسن',
    inspector2Id: '1002003005',
    sample: {
      source: 'خزان 1',
      productType: 'بنزين 95',
      usageType: 'تجاري',
      totalCapacity: '25000',
      totalMethod: 'عداد',
      presentQuantity: '18200',
      presentMethod: 'مسطرة',
      packSize: '1 لتر',
      sampleArea: 'فوهة التعبئة',
      containerCount: '3',
      retentionSizeChoice: '1 لتر',
      retentionOtherSize: '',
      retentionSize: '1 لتر',
      retentionCount: '1',
      notes: 'بيانات تجريبية'
    }
  };

  const ARABIC_INDICATORS = ['١', '٢', '٣', '٤', '٥'];

  const PREVIEW_SHEET_STYLE = [
    'width:min(280mm, 100%)',
    'margin:0 auto',
    'background:#ffffff',
    "font-family:'Cairo','Tajawal',sans-serif",
    'direction:rtl',
    'color:#1a2332',
    'box-sizing:border-box',
    'padding:10mm 10mm 8mm',
    'border-radius:14px',
    'box-shadow:0 14px 40px rgba(0,0,0,.12)'
  ].join(';');

  const FIELD_BOX_STYLE = [
    'border:1px solid #d5dce5',
    'border-radius:8px',
    'background:#f8f9fa',
    'padding:9px 12px',
    'min-height:44px',
    'display:flex',
    'flex-direction:column',
    'justify-content:center',
    'gap:4px',
    'box-sizing:border-box'
  ].join(';');

  const FIELD_LABEL_STYLE = 'font-size:10px;color:#6b7785;font-weight:700;line-height:1.2';
  const FIELD_VALUE_STYLE = 'font-size:11px;color:#1a2332;font-weight:600;line-height:1.55;word-break:break-word;white-space:pre-wrap';
  const CHIP_WRAP_STYLE = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center';
  const CHIP_BASE_STYLE = active => [
    'display:inline-flex',
    'align-items:center',
    'gap:5px',
    'padding:3px 8px',
    'border-radius:999px',
    `border:1px solid ${active ? '#1a3a5c' : '#d5dce5'}`,
    `background:${active ? '#e8f1fa' : '#ffffff'}`,
    `color:${active ? '#1a3a5c' : '#495057'}`,
    `font-size:${active ? '10.5px' : '10px'}`,
    `font-weight:${active ? 700 : 600}`,
    'line-height:1'
  ].join(';');

  const SAMPLE_TABLE_STYLE = [
    'width:100%',
    'border-collapse:collapse',
    'table-layout:fixed',
    'font-size:9px',
    'direction:rtl'
  ].join(';');

  const SAMPLE_TH_STYLE = [
    'background:#1a3a5c',
    'color:#ffffff',
    'border:1px solid rgba(255,255,255,.1)',
    'padding:7px 4px',
    'text-align:center',
    'font-weight:700',
    'vertical-align:middle',
    'line-height:1.25',
    'word-break:break-word'
  ].join(';');

  const SAMPLE_TD_STYLE = [
    'border:1px solid #d5dce5',
    'padding:6px 4px',
    'vertical-align:top',
    'text-align:center',
    'line-height:1.4',
    'word-break:break-word'
  ].join(';');
  const SAMPLE_EMPTY_TD_STYLE = [
    SAMPLE_TD_STYLE,
    'background:repeating-linear-gradient(-45deg,#f3f4f6,#f3f4f6 10px,#e5e7eb 10px,#e5e7eb 20px)',
    'color:#6b7280'
  ].join(';');
  const EXPORT_MIN_SAMPLE_ROWS = 5;

  const state = {
    sampleIdCounter: 0,
    previewOverlay: null,
    autosyncTimer: null
  };

  const libraryPromises = {};

  const els = {};

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    cacheElements();
    if (!els.form) {
      return;
    }

    attachGlobals();
    initializeRequiredGroups();
    applyCurrentDateTimeDefaults();
    renderInitialSampleRow();
    applyDemoData();
    initializeSignaturePads();
    bindEvents();
    syncFooterCounters();
    refreshAutoDateLabel();

    state.autosyncTimer = window.setInterval(refreshAutoDateLabel, 60000);
  }

  function cacheElements() {
    els.form = document.getElementById('mainForm');
    els.samplesBody = document.getElementById('samplesBody');
    els.totalSources = document.getElementById('totalSources');
    els.sampledSourceNos = document.getElementById('sampledSourceNos');
    els.visitDate = document.getElementById('visitDate');
    els.visitTime = document.getElementById('visitTime');
    els.visitDay = document.getElementById('day');
    els.autoDate = document.getElementById('autoDate');
    els.loadingOverlay = document.getElementById('loadingOverlay');
    els.loadingText = document.getElementById('loadingText');
    els.toastContainer = document.getElementById('toastContainer');
  }

  function attachGlobals() {
    window.addSampleRow = addSampleRow;
    window.clearSignature = clearSignature;
    window.fillDemoData = applyDemoData;
    window.previewForm = openPreview;
    window.closePreview = closePreview;
    window.exportPDF = exportPDF;
    window.exportWord = exportWord;
    window.resetForm = resetForm;
  }

  function initializeRequiredGroups() {
    const facilityTypeFirst = els.form.querySelector('input[name="facilityType"]');
    const idTypeFirst = els.form.querySelector('input[name="idType"]');

    if (facilityTypeFirst) {
      facilityTypeFirst.required = true;
    }

    if (idTypeFirst) {
      idTypeFirst.required = true;
    }
  }

  function bindEvents() {
    els.form.addEventListener('click', handleFormClick);
    els.form.addEventListener('input', handleFormInput);
    els.form.addEventListener('change', handleFormChange);
    document.addEventListener('keydown', handleDocumentKeydown);
    window.addEventListener('resize', handleWindowResize);
  }

  function handleFormClick(event) {
    const removeButton = event.target.closest('[data-action="remove-sample-row"]');
    if (removeButton) {
      removeSampleRow(removeButton);
    }
  }

  function handleFormInput(event) {
    const { target } = event;

    if (target.matches('input, select, textarea')) {
      target.classList.remove('error');
    }

    if (target === els.visitDate) {
      syncVisitDayFromDate();
    }

    if (target.closest('.sig-box')) {
      return;
    }

    if (state.previewOverlay) {
      updatePreviewOverlay();
    }
  }

  function handleFormChange(event) {
    const { target } = event;

    if (target === els.visitDate) {
      syncVisitDayFromDate();
    }

    if (state.previewOverlay) {
      updatePreviewOverlay();
    }
  }

  function handleDocumentKeydown(event) {
    if (event.key === 'Escape' && state.previewOverlay) {
      closePreview();
    }
  }

  function handleWindowResize() {
    if (state.previewOverlay) {
      updatePreviewOverlay();
    }
  }

  function applyCurrentDateTimeDefaults() {
    const now = new Date();

    if (els.visitDate && !els.visitDate.value) {
      els.visitDate.value = formatDateForInput(now);
    }

    if (els.visitTime && !els.visitTime.value) {
      els.visitTime.value = formatTimeForInput(now);
    }

    syncVisitDayFromDate();
  }

  function applyDemoData() {
    if (!els.form) {
      return;
    }

    const demo = DEMO_FORM_DATA;

    setFormValue('refNumber', demo.refNumber);
    setFormValue('visitDate', demo.visitDate);
    setFormValue('visitTime', demo.visitTime);
    setFormValue('region', demo.region);
    setFormValue('city', demo.city);
    setFormValue('district', demo.district);
    setFormValue('street', demo.street);
    setFormValue('coordinates', demo.coordinates);
    setFormValue('facilityName', demo.facilityName);
    setFormValue('facilityUnifiedNo', demo.facilityUnifiedNo);
    setFormValue('crStatus', demo.crStatus);
    setRadioValue('facilityType', demo.facilityType);
    setRadioValue('idType', demo.idType);
    setFormValue('repName', demo.repName);
    setFormValue('repCivilId', demo.repCivilId);
    setFormValue('repPhone', demo.repPhone);
    setFormValue('repTitle', demo.repTitle);
    setFormValue('repAuthority', demo.repAuthority);
    setFormValue('sampledSourceNos', demo.sampledSourceNos);
    setFormValue('ownerTitle', demo.ownerTitle);
    setFormValue('ownerName', demo.ownerName);
    setFormValue('ownerId', demo.ownerId);
    setFormValue('inspector1Name', demo.inspector1Name);
    setFormValue('inspector1Id', demo.inspector1Id);
    setFormValue('inspector2Name', demo.inspector2Name);
    setFormValue('inspector2Id', demo.inspector2Id);

    if (els.samplesBody) {
      els.samplesBody.innerHTML = '';
      state.sampleIdCounter = 0;
      addSampleRow(demo.sample);
    }

    syncVisitDayFromDate();
    syncFooterCounters();
  }

  function setFormValue(id, value) {
    const control = document.getElementById(id);
    if (!control) {
      return;
    }

    control.value = value;
    control.dispatchEvent(new Event('input', { bubbles: true }));
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function setRadioValue(name, value) {
    const control = els.form.querySelector(`input[name="${name}"][value="${value}"]`);
    if (!control) {
      return;
    }

    control.checked = true;
    control.dispatchEvent(new Event('input', { bubbles: true }));
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function refreshAutoDateLabel() {
    if (!els.autoDate) {
      return;
    }

    const now = new Date();
    els.autoDate.textContent = `تاريخ ووقت النظام: ${formatArabicDateTime(now)}`;
  }

  function syncVisitDayFromDate() {
    if (!els.visitDate || !els.visitDay || !els.visitDate.value) {
      return;
    }

    const parsed = parseDateInputValue(els.visitDate.value);
    if (!parsed) {
      return;
    }

    els.visitDay.value = DAY_OPTIONS[parsed.getDay()] || '';
  }

  function renderInitialSampleRow() {
    if (!els.samplesBody) {
      return;
    }

    if (!els.samplesBody.querySelector('tr')) {
      addSampleRow();
    }
  }

  function addSampleRow(prefill = {}) {
    const row = createSampleRow(prefill);
    els.samplesBody.appendChild(row);
    refreshSampleRowNumbers();
    syncFooterCounters();
    updatePreviewOverlay();
    return row;
  }

  function removeSampleRow(button) {
    const row = button.closest('tr');
    if (!row) {
      return;
    }

    const allRows = getSampleRows();
    if (allRows.length === 1) {
      clearSampleRow(row);
      showToast('تم تفريغ الصف الأخير بدلًا من حذفه.', 'info');
      updatePreviewOverlay();
      return;
    }

    row.remove();
    refreshSampleRowNumbers();
    syncFooterCounters();
    updatePreviewOverlay();
    showToast('تم حذف صف العينة.', 'success');
  }

  function createSampleRow(prefill) {
    const rowId = `sample-${++state.sampleIdCounter}`;
    const row = document.createElement('tr');
    row.dataset.rowId = rowId;
    const selectedRetentionSize = prefill.retentionSizeChoice || (prefill.retentionSize && prefill.retentionSize !== '1 لتر' ? 'أخرى' : prefill.retentionSize) || '';
    const retentionOtherSize = prefill.retentionOtherSize || (selectedRetentionSize === 'أخرى' ? (prefill.retentionSize || '') : '');

    row.innerHTML = `
      <td><span class="row-num">1</span></td>
      <td><input type="text" data-field="source" placeholder="مصدر العينة" required value="${escapeHtml(prefill.source || '')}" /></td>
      <td>${buildSelectHtml('productType', PRODUCT_TYPES, prefill.productType, true, 'نوع المنتج')}</td>
      <td>${buildSelectHtml('usageType', USAGE_TYPES, prefill.usageType, true, 'طبيعة الاستخدام')}</td>
      <td><input type="number" data-field="totalCapacity" min="0" step="0.001" placeholder="0" required value="${escapeHtml(prefill.totalCapacity || '')}" /></td>
      <td>${buildSelectHtml('totalMethod', MEASUREMENT_METHODS, prefill.totalMethod, true, 'وسيلة القياس')}</td>
      <td><input type="number" data-field="presentQuantity" min="0" step="0.001" placeholder="0" required value="${escapeHtml(prefill.presentQuantity || '')}" /></td>
      <td>${buildSelectHtml('presentMethod', MEASUREMENT_METHODS, prefill.presentMethod, true, 'وسيلة القياس')}</td>
      <td><input type="text" data-field="packSize" placeholder="مثلاً 20 لتر" required value="${escapeHtml(prefill.packSize || '')}" /></td>
      <td>${buildSelectHtml('sampleArea', SAMPLE_AREAS, prefill.sampleArea, true, 'منطقة السحب')}</td>
      <td><input type="number" data-field="containerCount" min="0" step="1" placeholder="0" required value="${escapeHtml(prefill.containerCount || '')}" /></td>
      <td>
        <div class="retention-block">
          <div>حجم العبوات:</div>
          ${buildRadioChoice(rowId, 'retentionSize', '1 لتر', selectedRetentionSize === '1 لتر', false)}
          <div class="ret-row">
            ${buildRadioChoice(rowId, 'retentionSize', 'أخرى', selectedRetentionSize === 'أخرى', false)}
            <input type="text" data-field="retentionOtherSize" placeholder="أخرى" value="${escapeHtml(retentionOtherSize)}" />
          </div>
          <div>عدد العبوات:</div>
          <div class="ret-row">
            <span>(</span>
            <input type="number" data-field="retentionCount" min="0" step="1" placeholder="0" value="${escapeHtml(prefill.retentionCount || '')}" />
            <span>) عبوة</span>
          </div>
        </div>
      </td>
      <td><textarea data-field="notes" rows="2" placeholder="إيضاحات">${escapeHtml(prefill.notes || '')}</textarea></td>
      <td class="no-print col-action">
        <button type="button" class="btn-danger" data-action="remove-sample-row" aria-label="حذف صف العينة">✕</button>
      </td>
    `;

    return row;
  }

  function buildSelectHtml(fieldName, options, value, required, placeholder) {
    const optionMarkup = options
      .map(option => `<option value="${escapeHtml(option)}"${option === value ? ' selected' : ''}>${escapeHtml(option)}</option>`)
      .join('');

    return `
      <select data-field="${fieldName}"${required ? ' required' : ''}>
        <option value="">${escapeHtml(placeholder || 'اختر')}</option>
        ${optionMarkup}
      </select>
    `;
  }

  function buildRadioChoice(rowId, groupName, label, checked, required) {
    return `
      <label class="td-checkbox-item">
        <input type="radio" name="${rowId}-${groupName}" value="${escapeHtml(label)}"${checked ? ' checked' : ''}${required ? ' required' : ''} />
        <span>${escapeHtml(label)}</span>
      </label>
    `;
  }

  function clearSampleRow(row) {
    row.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(control => {
      control.value = '';
    });

    row.querySelectorAll('select').forEach(control => {
      control.selectedIndex = 0;
    });

    row.querySelectorAll('input[type="radio"]').forEach(control => {
      control.checked = false;
    });
  }

  function refreshSampleRowNumbers() {
    getSampleRows().forEach((row, index) => {
      const numberCell = row.querySelector('.row-num');
      if (numberCell) {
        numberCell.textContent = String(index + 1);
      }
    });
  }

  function syncFooterCounters() {
    if (els.totalSources) {
      els.totalSources.value = String(getSampleRows().length);
    }
  }

  function getSampleRows() {
    return Array.from(els.samplesBody.querySelectorAll('tr'));
  }

  function initializeSignaturePads() {
    document.querySelectorAll('.sig-canvas').forEach(canvas => {
      prepareSignatureCanvas(canvas);
    });
  }

  function prepareSignatureCanvas(canvas) {
    if (!canvas || canvas.dataset.signatureReady === 'true') {
      return;
    }

    const context = canvas.getContext('2d');
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const rect = canvas.getBoundingClientRect();

    canvas.width = Math.max(1, Math.round(rect.width * ratio));
    canvas.height = Math.max(1, Math.round(rect.height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.lineWidth = 2.4;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = '#1a2332';

    let drawing = false;

    const getPoint = event => {
      const bounds = canvas.getBoundingClientRect();
      return {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top
      };
    };

    const beginStroke = event => {
      drawing = true;
      const point = getPoint(event);
      context.beginPath();
      context.moveTo(point.x, point.y);
      hideSignatureHint(canvas);
      canvas.setPointerCapture?.(event.pointerId);
      event.preventDefault();
    };

    const drawStroke = event => {
      if (!drawing) {
        return;
      }

      const point = getPoint(event);
      context.lineTo(point.x, point.y);
      context.stroke();
      event.preventDefault();
    };

    const finishStroke = event => {
      if (!drawing) {
        return;
      }

      drawing = false;
      context.closePath();
      updateSignatureHint(canvas);
      canvas.releasePointerCapture?.(event.pointerId);
      event.preventDefault();
    };

    canvas.addEventListener('pointerdown', beginStroke);
    canvas.addEventListener('pointermove', drawStroke);
    canvas.addEventListener('pointerup', finishStroke);
    canvas.addEventListener('pointercancel', finishStroke);
    canvas.addEventListener('pointerleave', finishStroke);

    canvas.dataset.signatureReady = 'true';
    updateSignatureHint(canvas);
  }

  function updateSignatureHint(canvas) {
    const hint = canvas?.parentElement?.querySelector('.sig-hint');
    if (!hint) {
      return;
    }

    hint.style.display = hasInk(canvas) ? 'none' : '';
  }

  function hideSignatureHint(canvas) {
    const hint = canvas?.parentElement?.querySelector('.sig-hint');
    if (hint) {
      hint.style.display = 'none';
    }
  }

  function hasInk(canvas) {
    if (!canvas) {
      return false;
    }

    const context = canvas.getContext('2d');
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height).data;

    for (let index = 3; index < imageData.length; index += 4) {
      if (imageData[index] > 0) {
        return true;
      }
    }

    return false;
  }

  function clearSignature(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      return;
    }

    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    updateSignatureHint(canvas);
    updatePreviewOverlay();
    showToast('تم مسح التوقيع.', 'info');
  }

  function getSignatureDataUrl(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !hasInk(canvas)) {
      return null;
    }

    return canvas.toDataURL('image/png');
  }

  function collectFormData() {
    const facilityType = getCheckedValue('facilityType');
    const idType = getCheckedValue('idType');

    return {
      refNumber: valueById('refNumber'),
      visitDay: valueById('day'),
      visitDate: valueById('visitDate'),
      visitTime: valueById('visitTime'),
      region: valueById('region'),
      city: valueById('city'),
      district: valueById('district'),
      street: valueById('street'),
      coordinates: valueById('coordinates'),
      facilityName: valueById('facilityName'),
      facilityUnifiedNo: valueById('facilityUnifiedNo'),
      crStatus: valueById('crStatus'),
      facilityType,
      idType,
      repName: valueById('repName'),
      repCivilId: valueById('repCivilId'),
      repPhone: valueById('repPhone'),
      repTitle: valueById('repTitle'),
      repAuthority: valueById('repAuthority'),
      totalSources: valueById('totalSources'),
      sampledSourceNos: valueById('sampledSourceNos'),
      ownerTitle: valueById('ownerTitle'),
      ownerName: valueById('ownerName'),
      ownerId: valueById('ownerId'),
      inspector1Name: valueById('inspector1Name'),
      inspector1Id: valueById('inspector1Id'),
      inspector2Name: valueById('inspector2Name'),
      inspector2Id: valueById('inspector2Id'),
      samples: getSampleRows().map((row, index) => ({
        index: index + 1,
        rowId: row.dataset.rowId || `sample-${index + 1}`,
        source: rowFieldValue(row, 'source'),
        productType: rowFieldValue(row, 'productType'),
        usageType: rowFieldValue(row, 'usageType'),
        totalCapacity: rowFieldValue(row, 'totalCapacity'),
        totalMethod: rowFieldValue(row, 'totalMethod'),
        presentQuantity: rowFieldValue(row, 'presentQuantity'),
        presentMethod: rowFieldValue(row, 'presentMethod'),
        packSize: rowFieldValue(row, 'packSize'),
        sampleArea: rowFieldValue(row, 'sampleArea'),
        containerCount: rowFieldValue(row, 'containerCount'),
        retentionSizeChoice: rowCheckedValue(row, `${row.dataset.rowId}-retentionSize`),
        retentionOtherSize: rowFieldValue(row, 'retentionOtherSize'),
        retentionSize: resolveRetentionSizeValue(
          rowCheckedValue(row, `${row.dataset.rowId}-retentionSize`),
          rowFieldValue(row, 'retentionOtherSize')
        ),
        retentionCount: rowFieldValue(row, 'retentionCount'),
        notes: rowFieldValue(row, 'notes')
      })),
      signatures: {
        inspector1: getSignatureDataUrl('inspector1Sign'),
        inspector2: getSignatureDataUrl('inspector2Sign'),
        owner: getSignatureDataUrl('ownerSign')
      },
      generatedAt: new Date()
    };
  }

  function rowFieldValue(row, fieldName) {
    const control = row.querySelector(`[data-field="${fieldName}"]`);
    return control ? control.value.trim() : '';
  }

  function rowCheckedValue(row, name) {
    const checked = row.querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : '';
  }

  function resolveRetentionSizeValue(choice, otherValue) {
    if (choice === '1 لتر') {
      return '1 لتر';
    }

    if (choice === 'أخرى') {
      return String(otherValue || '').trim();
    }

    return '';
  }

  function valueById(id) {
    const control = document.getElementById(id);
    return control ? control.value.trim() : '';
  }

  function getCheckedValue(name) {
    const checked = els.form.querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : '';
  }

  function openPreview() {
    const data = collectFormData();
    const overlay = ensurePreviewOverlay();
    overlay.querySelector('[data-preview-shell]').innerHTML = buildPreviewMarkup(data);
    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function updatePreviewOverlay() {
    if (!state.previewOverlay || state.previewOverlay.classList.contains('hidden')) {
      return;
    }

    const data = collectFormData();
    const shell = state.previewOverlay.querySelector('[data-preview-shell]');
    if (shell) {
      shell.innerHTML = buildPreviewMarkup(data);
    }
  }

  function ensurePreviewOverlay() {
    if (state.previewOverlay) {
      return state.previewOverlay;
    }

    const overlay = document.createElement('div');
    overlay.id = 'previewOverlay';
    overlay.className = 'no-print';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:12000',
      'background:rgba(8,16,28,.78)',
      'backdrop-filter:blur(4px)',
      'display:flex',
      'flex-direction:column'
    ].join(';');

    overlay.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;background:linear-gradient(135deg,#10243f,#1a3a5c);color:#ffffff;box-shadow:0 2px 16px rgba(0,0,0,.18);">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span style="font-size:1.25rem;line-height:1">👁</span>
          <div>
            <div style="font-weight:800;font-size:.96rem;">معاينة قبل الطباعة</div>
            <div style="font-size:.74rem;opacity:.8;">هذه النسخة هي التي ستُصدَّر إلى PDF أو Word</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline" style="border-color:rgba(255,255,255,.35);color:#fff;background:rgba(255,255,255,.08);" onclick="closePreview()">إغلاق</button>
          <button type="button" class="btn btn-word" onclick="exportWord()">تصدير Word</button>
          <button type="button" class="btn btn-primary" onclick="exportPDF()">طباعة PDF</button>
        </div>
      </div>
      <div style="flex:1;overflow:auto;padding:16px;">
        <div data-preview-shell style="max-width:100%;overflow:auto;"></div>
      </div>
    `;

    overlay.addEventListener('click', event => {
      if (event.target === overlay) {
        closePreview();
      }
    });

    document.body.appendChild(overlay);
    state.previewOverlay = overlay;
    return overlay;
  }

  function closePreview() {
    if (!state.previewOverlay) {
      return;
    }

    state.previewOverlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function buildPreviewMarkup(data) {
    return `
      <div style="${PREVIEW_SHEET_STYLE}">
        ${buildPreviewHeader(data)}
        ${buildPreviewSection('بيانات الزيارة', buildPreviewGrid([
      { label: 'اليوم', value: data.visitDay },
      { label: 'التاريخ', value: formatDateForDisplay(data.visitDate) },
      { label: 'الوقت', value: formatTimeForDisplay(data.visitTime) },
      { label: 'المنطقة', value: data.region },
      { label: 'المدينة', value: data.city },
      { label: 'الحي', value: data.district },
      { label: 'الشارع', value: data.street },
      { label: 'الإحداثيات', value: data.coordinates }
    ], 4), 0)}

        ${buildPreviewSection('بيانات المنشأة', buildPreviewGrid([
      { label: 'اسم المنشأة', value: data.facilityName, span: 2 },
      { label: 'رقم المنشأة الموحد', value: data.facilityUnifiedNo },
      { label: 'حالة السجل التجاري', value: data.crStatus },
      { label: 'نوع المنشأة', html: renderChoiceChips(data.facilityType, ['فرد', 'مؤسسة', 'شركة']), span: 2 },
      { label: 'نوع الهوية', html: renderChoiceChips(data.idType, ['هوية وطنية', 'إقامة', 'سجل تجاري']), span: 2 }
    ], 4), 1)}

        ${buildPreviewSection('بيانات ممثل المنشأة', buildPreviewGrid([
      { label: 'الاسم', value: data.repName },
      { label: 'رقم السجل المدني', value: data.repCivilId },
      { label: 'رقم الجوال', value: data.repPhone },
      { label: 'الصفة', value: data.repTitle, span: 2 },
      { label: 'سند الصفة', value: data.repAuthority, span: 2 }
    ], 4), 2)}

        ${buildPreviewSection('جدول العينات المسحوبة', buildSamplesPreviewTable(data.samples, data), 3)}

        ${buildPreviewSection('التوقيعات', buildSignaturesPreview(data), 4)}

        ${buildPreviewFooter()}
      </div>
    `;
  }

  function buildPreviewHeader(data) {
    return `
      <div style="display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:center;padding-bottom:12px;border-bottom:3px solid #1a3a5c;">
        <div style="display:flex;align-items:center;gap:12px;min-width:0;">
          <div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#1a3a5c,#3572a8);display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.55rem;box-shadow:0 4px 14px rgba(26,58,92,.25);flex-shrink:0;">🛢️</div>
          <div style="min-width:0;">
            <div style="font-size:12px;font-weight:800;color:#1a3a5c;">المملكة العربية السعودية</div>
            <div style="font-size:11px;color:#667281;line-height:1.5;">هيئة المواد البترولية والبتروكيماوية</div>
          </div>
        </div>

        <div style="text-align:center;min-width:0;">
          <div style="font-size:22px;font-weight:800;color:#1a3a5c;line-height:1.15;">محضر سحب عينات</div>
          <div style="font-size:11px;color:#667281;margin-top:4px;">نظام المواد البترولية والبتروكيماوية</div>
          <div style="display:inline-flex;align-items:center;justify-content:center;padding:4px 12px;margin-top:8px;border-radius:999px;border:1px solid #f0d7a7;background:#fff7ea;color:#b17605;font-size:10px;font-weight:800;letter-spacing:.2px;">مقيد — Restricted</div>
        </div>

        <div style="text-align:left;min-width:150px;">
          <div style="font-size:10px;color:#6b7785;font-weight:700;">الرقم المرجعي</div>
          <div style="margin-top:4px;padding:8px 10px;border:1px solid #d5dce5;border-radius:8px;background:#f8f9fa;text-align:center;font-size:11px;font-weight:700;color:#1a2332;">${formatDisplayValue(data.refNumber)}</div>
          <div style="margin-top:6px;font-size:10px;color:#6b7785;text-align:center;line-height:1.5;">${formatArabicDateTime(data.generatedAt)}</div>
        </div>
      </div>
    `;
  }

  function buildPreviewSection(title, bodyHtml, indicatorIndex) {
    const indicator = ARABIC_INDICATORS[indicatorIndex ?? 0] || '•';
    return `
      <section style="margin-top:10px;border:1px solid #d5dce5;border-right:4px solid #1a3a5c;border-radius:12px;overflow:hidden;break-inside:avoid;page-break-inside:avoid;">
        <div style="background:linear-gradient(135deg,#1a3a5c,#245080);color:#fff;padding:10px 14px;display:flex;align-items:center;gap:10px;">
          <span style="width:30px;height:30px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.25);font-size:1rem;font-weight:800;flex-shrink:0;">${indicator}</span>
          <h3 style="font-size:15px;font-weight:800;line-height:1.2;margin:0;">${escapeHtml(title)}</h3>
        </div>
        <div style="padding:14px;">${bodyHtml}</div>
      </section>
    `;
  }

  function buildPreviewGrid(items, columns) {
    return `
      <div style="display:grid;grid-template-columns:repeat(${columns}, minmax(0, 1fr));gap:10px;">
        ${items.map(item => buildPreviewField(item)).join('')}
      </div>
    `;
  }

  function buildPreviewField(item) {
    const span = item.span || 1;
    const content = item.html ? item.html : buildPreviewValue(item.value);

    return `
      <div style="${FIELD_BOX_STYLE};grid-column:span ${span};">
        <div style="${FIELD_LABEL_STYLE};">${escapeHtml(item.label)}</div>
        <div style="${FIELD_VALUE_STYLE};">${content}</div>
      </div>
    `;
  }

  function buildPreviewValue(value) {
    return escapeHtml(formatDisplayValue(value));
  }

  function renderChoiceChips(selectedValue, options) {
    return `<div style="${CHIP_WRAP_STYLE};">${options.map(option => renderChoiceChip(option, option === selectedValue)).join('')}</div>`;
  }

  function renderChoiceChip(label, active) {
    return `<span style="${CHIP_BASE_STYLE(active)}"><span style="font-size:11px;line-height:1;">${active ? '☑' : '☐'}</span>${escapeHtml(label)}</span>`;
  }

  function resolveOtherOptionValue(selectedValue, options) {
    const normalizedValue = String(selectedValue || '').trim();
    return normalizedValue && !options.includes(normalizedValue) ? normalizedValue : '';
  }

  function buildPreviewSampleText(value, placeholderCell = false, options = {}) {
    const text = String(value ?? '').trim();
    const lines = options.lines ?? 1;
    const alignment = options.alignment ?? 'center';

    if (text) {
      return `<div style="text-align:${alignment};white-space:pre-wrap;">${escapeHtml(text)}</div>`;
    }

    if (!placeholderCell) {
      return '&nbsp;';
    }

    return `
      <div style="display:flex;flex-direction:column;gap:4px;">
        ${Array.from({ length: lines }, () => '<div style="height:1.2em;border-bottom:1px dotted #98a2b3;"></div>').join('')}
      </div>
    `;
  }

  function buildPreviewChoiceList(selectedValue, options, config = {}) {
    const selected = String(selectedValue || '').trim();
    const includeOther = Boolean(config.includeOther);
    const otherLabel = config.otherLabel || 'أخرى';
    const otherValue = config.otherValue || resolveOtherOptionValue(selected, options);
    const otherSelected = includeOther && Boolean(otherValue);

    const items = options.map(option => `
      <div style="display:flex;align-items:flex-start;gap:4px;justify-content:flex-end;">
        <span>${option === selected ? '☑' : '☐'}</span>
        <span>${escapeHtml(option)}</span>
      </div>
    `);

    if (includeOther) {
      items.push(`
        <div style="display:flex;align-items:flex-start;gap:4px;justify-content:flex-end;">
          <span>${otherSelected ? '☑' : '☐'}</span>
          <span>${escapeHtml(otherLabel)} ${escapeHtml(otherValue || '...............')}</span>
        </div>
      `);
    }

    return `
      <div style="display:flex;flex-direction:column;gap:2px;line-height:1.45;text-align:right;">
        ${items.join('')}
      </div>
    `;
  }

  function buildPreviewRetentionCell(sample) {
    const selectedChoice = sample.retentionSizeChoice || '';
    const selectedOther = selectedChoice === 'أخرى';
    const otherValue = selectedOther ? (sample.retentionOtherSize || sample.retentionSize || '') : '';
    const countValue = String(sample.retentionCount || '').trim();

    return `
      <div style="display:flex;flex-direction:column;gap:2px;line-height:1.45;text-align:right;">
        <div>حجم العبوات:</div>
        <div> ${selectedChoice === '1 لتر' ? '☑' : '☐'} 1 لتر</div>
        <div> ${selectedOther ? '☑' : '☐'} أخرى ${escapeHtml(otherValue || '...............')}</div>
        <div>عدد العبوات:</div>
        <div>( ${escapeHtml(countValue || ' ')} ) عبوة</div>
      </div>
    `;
  }

  function normalizeSamplesForExport(samples, minimumRows = EXPORT_MIN_SAMPLE_ROWS) {
    const normalized = Array.isArray(samples)
      ? samples.map((sample, index) => ({
        ...sample,
        index: index + 1,
        isPlaceholder: Boolean(sample?.isPlaceholder)
      }))
      : [];

    while (normalized.length < minimumRows) {
      normalized.push(createEmptyExportSample(normalized.length + 1));
    }

    return normalized;
  }

  function createEmptyExportSample(index) {
    return {
      index,
      rowId: `export-empty-${index}`,
      source: '',
      productType: '',
      usageType: '',
      totalCapacity: '',
      totalMethod: '',
      presentQuantity: '',
      presentMethod: '',
      packSize: '',
      sampleArea: '',
      containerCount: '',
      retentionSizeChoice: '',
      retentionOtherSize: '',
      retentionSize: '',
      retentionCount: '',
      notes: '',
      isPlaceholder: true
    };
  }

  function buildSamplesPreviewTable(samples, data) {
    const previewSamples = normalizeSamplesForExport(samples);
    const columns = [
      { key: 'index', label: '#' },
      { key: 'source', label: 'مصدر العينة' },
      { key: 'productType', label: 'نوع المنتج' },
      { key: 'usageType', label: 'طبيعة الاستخدام' },
      { key: 'totalCapacity', label: 'السعة الإجمالية' },
      { key: 'totalMethod', label: 'وسيلة القياس\n(الإجمالية)' },
      { key: 'presentQuantity', label: 'الكمية المتواجدة' },
      { key: 'presentMethod', label: 'وسيلة القياس\n(المتواجدة)' },
      { key: 'packSize', label: 'حجم العبوة' },
      { key: 'sampleArea', label: 'منطقة السحب' },
      { key: 'containerCount', label: 'عدد العبوات' },
      { key: 'retention', label: 'عينة الاستبقاء' },
      { key: 'notes', label: 'إيضاحات' }
    ];

    return `
      <div style="overflow-x:auto;">
        <table style="${SAMPLE_TABLE_STYLE};">
          <colgroup>
            <col style="width:4.5%" />
            <col style="width:8%" />
            <col style="width:8%" />
            <col style="width:8%" />
            <col style="width:7%" />
            <col style="width:8%" />
            <col style="width:7%" />
            <col style="width:8%" />
            <col style="width:7.5%" />
            <col style="width:8%" />
            <col style="width:6.5%" />
            <col style="width:10%" />
            <col style="width:18%" />
          </colgroup>
          <thead>
            <tr>
              ${columns.map(column => `<th style="${SAMPLE_TH_STYLE};">${column.label.replace(/\n/g, '<br>')}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${previewSamples.map(sample => {
      const cellStyle = sample.isPlaceholder ? SAMPLE_EMPTY_TD_STYLE : SAMPLE_TD_STYLE;
      const indexStyle = `${cellStyle};font-weight:700;color:${sample.isPlaceholder ? '#6b7280' : '#1a3a5c'};`;
      const notesStyle = `${cellStyle};text-align:right;white-space:pre-wrap;`;
      const basePlaceholder = Boolean(sample.isPlaceholder);

      return `
              <tr style="break-inside:avoid;page-break-inside:avoid;">
                <td style="${indexStyle}">${sample.index}</td>
                <td style="${cellStyle};">${buildPreviewSampleText(sample.source, basePlaceholder)}</td>
                <td style="${cellStyle};">${buildPreviewChoiceList(sample.productType, PRODUCT_TYPES)}</td>
                <td style="${cellStyle};">${buildPreviewChoiceList(sample.usageType, USAGE_TYPES)}</td>
                <td style="${cellStyle};">${buildPreviewSampleText(sample.totalCapacity, basePlaceholder)}</td>
                <td style="${cellStyle};">${buildPreviewChoiceList(sample.totalMethod, MEASUREMENT_METHODS)}</td>
                <td style="${cellStyle};">${buildPreviewSampleText(sample.presentQuantity, basePlaceholder)}</td>
                <td style="${cellStyle};">${buildPreviewChoiceList(sample.presentMethod, MEASUREMENT_METHODS)}</td>
                <td style="${cellStyle};">${buildPreviewChoiceList(sample.packSize, PACK_SIZE_CHOICES, { includeOther: true })}</td>
                <td style="${cellStyle};">${buildPreviewSampleText(sample.sampleArea, basePlaceholder)}</td>
                <td style="${cellStyle};">${buildPreviewSampleText(sample.containerCount, basePlaceholder)}</td>
                <td style="${cellStyle};">${buildPreviewRetentionCell(sample)}</td>
                <td style="${notesStyle}">${buildPreviewSampleText(sample.notes, basePlaceholder, { alignment: 'right', lines: 3 })}</td>
              </tr>
            `;
    }).join('')}
          </tbody>
        </table>
      </div>

      <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;">
        <div style="${FIELD_BOX_STYLE};min-width:240px;flex:1;">
          <div style="${FIELD_LABEL_STYLE};">إجمالي عدد المصدر / المصادر</div>
          <div style="${FIELD_VALUE_STYLE};">${buildPreviewCell(data.totalSources)}</div>

          <div style="${FIELD_LABEL_STYLE};">تم سحب عينات من المصدر/المصادر رقم</div>
          <div style="${FIELD_VALUE_STYLE};">${buildPreviewCell(data.sampledSourceNos)}</div>
          <div style="${FIELD_LABEL_STYLE};">المشار اليه/إليها في الجدول أعلاه</div>
        </div>
      </div>
    `;
  }

  function buildPreviewCell(value, placeholderCell = false) {
    if (placeholderCell) {
      return buildPreviewSampleText('', true);
    }

    return escapeHtml(formatDisplayValue(value));
  }

  function buildSignaturesPreview(data) {
    return `
      <div style="display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:12px;">
        ${buildSignatureCardPreview('المفتش الأول', data.inspector1Name, data.inspector1Id, data.signatures.inspector1)}
        ${buildSignatureCardPreview('المفتش الثاني', data.inspector2Name, data.inspector2Id, data.signatures.inspector2)}
        ${buildSignatureCardPreview('صاحب المنشأة أو المسؤول', data.ownerName, data.ownerId, data.signatures.owner, data.ownerTitle)}
      </div>
    `;
  }

  function buildSignatureCardPreview(title, name, idNumber, signatureDataUrl, extraTitle) {
    const signatureHtml = signatureDataUrl
      ? `<img src="${signatureDataUrl}" alt="التوقيع" style="max-width:100%;max-height:60px;object-fit:contain;display:block;margin:0 auto;" />`
      : `<div style="height:60px;border-bottom:1px dashed #9aa6b4;display:flex;align-items:flex-end;justify-content:center;color:#9aa6b4;font-size:10px;">${escapeHtml('التوقيع')}</div>`;

    return `
      <article style="border:1px solid #d5dce5;border-radius:12px;overflow:hidden;background:#f8f9fa;break-inside:avoid;page-break-inside:avoid;">
        <div style="background:#1a3a5c;color:#fff;padding:9px 12px;font-weight:800;font-size:11px;text-align:center;">${escapeHtml(title)}</div>
        <div style="padding:12px;display:flex;flex-direction:column;gap:10px;">
          ${extraTitle ? `<div style="${FIELD_BOX_STYLE};background:#eef4fa;"><div style="${FIELD_LABEL_STYLE};">الصفة</div><div style="${FIELD_VALUE_STYLE};">${buildPreviewCell(extraTitle)}</div></div>` : ''}
          <div style="${FIELD_BOX_STYLE};"><div style="${FIELD_LABEL_STYLE};">الاسم</div><div style="${FIELD_VALUE_STYLE};">${buildPreviewCell(name)}</div></div>
          <div style="${FIELD_BOX_STYLE};"><div style="${FIELD_LABEL_STYLE};">رقم الهوية</div><div style="${FIELD_VALUE_STYLE};">${buildPreviewCell(idNumber)}</div></div>
          <div style="${FIELD_BOX_STYLE};background:#ffffff;">
            <div style="${FIELD_LABEL_STYLE};">التوقيع</div>
            <div style="padding:10px;border:1px dashed #d0d7df;border-radius:10px;background:#fff;min-height:84px;display:flex;align-items:center;justify-content:center;">${signatureHtml}</div>
          </div>
        </div>
      </article>
    `;
  }

  function buildPreviewFooter() {
    return `
      <div style="margin-top:10px;background:#1a3a5c;color:rgba(255,255,255,.82);padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:10px;border-radius:0 0 12px 12px;">
        <div style="color:#fdf3e3;font-weight:700;">مقيد — Restricted</div>
        <div>صفحة 1 من 1</div>
        <div>نظام المواد البترولية والبتروكيماوية</div>
      </div>
    `;
  }

  function validateBeforeExport() {
    clearValidationMarks();

    if (typeof els.form.reportValidity === 'function' && !els.form.checkValidity()) {
      els.form.reportValidity();
      markFirstInvalidField();
      showToast('يرجى استكمال الحقول المطلوبة قبل التصدير.', 'error');
      return false;
    }

    return true;
  }

  function clearValidationMarks() {
    els.form.querySelectorAll('.error').forEach(control => control.classList.remove('error'));
  }

  function markFirstInvalidField() {
    const invalid = els.form.querySelector(':invalid');
    if (invalid) {
      invalid.classList.add('error');
      invalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  async function exportPDF() {
    if (!validateBeforeExport()) {
      return;
    }

    await ensureExternalLibrary('html2pdf', [
      'https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js',
      'https://unpkg.com/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js'
    ]);

    if (typeof window.html2pdf !== 'function') {
      showToast('تعذر العثور على مكتبة PDF.', 'error');
      return;
    }

    showLoading('جارٍ تجهيز ملف PDF...');

    const data = collectFormData();
    const container = createOffscreenExportContainer(data);

    try {
      await waitForFonts();

      const fileName = generateFileName('pdf');
      await window.html2pdf()
        .set({
          margin: [8, 8, 8, 8],
          filename: fileName,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: {
            scale: Math.min(2, window.devicePixelRatio || 2),
            useCORS: true,
            backgroundColor: '#ffffff',
            logging: false
          },
          jsPDF: {
            unit: 'mm',
            format: 'a4',
            orientation: 'landscape'
          },
          pagebreak: {
            mode: ['css', 'legacy', 'avoid-all']
          }
        })
        .from(container)
        .save();

      showToast('تم إنشاء ملف PDF بنجاح.', 'success');
    } catch (error) {
      console.error(error);
      showToast('حدث خطأ أثناء إنشاء ملف PDF.', 'error');
    } finally {
      container.remove();
      hideLoading();
    }
  }

  function createOffscreenExportContainer(data) {
    const container = document.createElement('div');
    container.setAttribute('aria-hidden', 'true');
    container.style.cssText = [
      'position:fixed',
      'left:-12000px',
      'top:0',
      'width:280mm',
      'background:#ffffff',
      'direction:rtl',
      'z-index:-1',
      'overflow:hidden'
    ].join(';');

    container.innerHTML = buildPreviewMarkup(data);
    document.body.appendChild(container);
    return container;
  }

  async function exportWord() {
    if (!validateBeforeExport()) {
      return;
    }

    await ensureExternalLibrary('docx', [
      'https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js',
      'https://unpkg.com/docx@8.5.0/build/index.umd.js'
    ]);

    if (!window.docx || !window.docx.Document || !window.docx.Packer) {
      showToast('تعذر العثور على مكتبة Word.', 'error');
      return;
    }

    showLoading('جارٍ تجهيز ملف Word...');

    try {
      const data = collectFormData();
      const document = buildWordDocument(data);
      const blob = await window.docx.Packer.toBlob(document);
      downloadBlob(blob, generateFileName('docx'));
      showToast('تم إنشاء ملف Word بنجاح.', 'success');
    } catch (error) {
      console.error(error);
      showToast('حدث خطأ أثناء إنشاء ملف Word.', 'error');
    } finally {
      hideLoading();
    }
  }

  const WORD_TABLE_COLUMN_COUNT = 29;
  const WORD_TABLE_COLUMN_WIDTH = 560;
  const WORD_TABLE_COLUMN_WIDTHS = Array.from({ length: WORD_TABLE_COLUMN_COUNT }, () => WORD_TABLE_COLUMN_WIDTH);
  const WORD_TABLE_WIDTH = WORD_TABLE_COLUMN_COUNT * WORD_TABLE_COLUMN_WIDTH;
  const WORD_TITLE_COLOR = 'FFFFFF';
  const WORD_TEXT_COLOR = '1A2332';
  const WORD_MUTED_COLOR = '667281';
  const WORD_PLACEHOLDER_FILL = 'F3F4F6';
  const WORD_SECTION_FILL = '2E653E';
  const WORD_HEADER_FILL = WORD_SECTION_FILL;
  const WORD_ROW_FILL = 'FFFFFF';
  const WORD_CELL_FILL = 'FFFFFF';
  const WORD_BORDER_COLOR = 'D5DCE5';

  function buildWordDocument(data) {
    const d = window.docx;

    const sectionChildren = [makeWordTable(buildWordBodyRows(data))];

    return new d.Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                orientation: d.PageOrientation.LANDSCAPE
              },
              margin: {
                top: 360,
                right: 240,
                bottom: 360,
                left: 240
              }
            }
          },
          children: sectionChildren
        }
      ]
    });
  }

  function makeWordParagraph(text, options = {}) {
    const d = window.docx;
    return makeWordParagraphFromRuns([
      makeWordRun(text, {
        bold: Boolean(options.bold),
        size: options.size ?? 18,
        color: options.color ?? WORD_TEXT_COLOR,
        font: options.font ?? 'Traditional Arabic'
      })
    ], {
      alignment: options.alignment ?? d.AlignmentType.LEFT,
      bidirectional: options.bidirectional ?? true,
      after: options.after ?? 0,
      before: options.before ?? 0
    });
  }

  function makeWordSpacer(lines = 1) {
    const d = window.docx;
    return new d.Paragraph({ spacing: { after: 120 * lines } });
  }

  function makeWordSectionTitle(title) {
    const d = window.docx;
    return new d.Paragraph({
      alignment: d.AlignmentType.RIGHT,
      spacing: { before: 120, after: 80 },
      children: [
        new d.TextRun({ text: String(title), bold: true, size: 22, color: '1A3A5C', font: 'Cairo' })
      ]
    });
  }

  function buildWordKeyValueTable(pairs) {
    const d = window.docx;
    const rows = [];

    for (let index = 0; index < pairs.length; index += 2) {
      const left = pairs[index];
      const right = pairs[index + 1];

      rows.push(new d.TableRow({
        children: [
          makeWordLabelCell(left[0]),
          makeWordValueCell(left[1]),
          makeWordLabelCell(right ? right[0] : ''),
          makeWordValueCell(right ? right[1] : '')
        ]
      }));
    }

    return new d.Table({ rows });
  }

  function makeWordLabelCell(text) {
    const d = window.docx;
    return new d.TableCell({
      children: [makeWordParagraph(text, { size: 21, bold: true, after: 0 })]
    });
  }

  function makeWordValueCell(text) {
    const d = window.docx;
    return new d.TableCell({
      children: [makeWordParagraph(formatDisplayValue(text), { size: 21, after: 0 })]
    });
  }

  function buildWordSamplesTable(samples) {
    const d = window.docx;
    const headerLabels = ['#', 'مصدر العينة', 'نوع المنتج', 'طبيعة الاستخدام', 'السعة الإجمالية', 'وسيلة القياس الإجمالية', 'الكمية المتواجدة', 'وسيلة القياس المتواجدة', 'حجم العبوة', 'منطقة السحب', 'عدد العبوات', 'عينة الاستبقاء', 'إيضاحات'];

    const rows = [
      new d.TableRow({
        children: headerLabels.map(label => new d.TableCell({ children: [makeWordParagraph(label, { bold: true, size: 6, alignment: d.AlignmentType.CENTER, after: 0 })] }))
      })
    ];

    samples.forEach(sample => {
      rows.push(new d.TableRow({
        children: [
          makeWordCenteredCell(String(sample.index)),
          makeWordCenteredCell(sample.source),
          makeWordCenteredCell(sample.productType),
          makeWordCenteredCell(sample.usageType),
          makeWordCenteredCell(sample.totalCapacity),
          makeWordCenteredCell(sample.totalMethod),
          makeWordCenteredCell(sample.presentQuantity),
          makeWordCenteredCell(sample.presentMethod),
          makeWordCenteredCell(sample.packSize),
          makeWordCenteredCell(sample.sampleArea),
          makeWordCenteredCell(sample.containerCount),
          makeWordCenteredCell(sample.retentionSize || sample.retentionCount || ''),
          makeWordCenteredCell(sample.notes)
        ]
      }));
    });

    return new d.Table({ rows });
  }

  function makeWordCenteredCell(text) {
    const d = window.docx;
    return new d.TableCell({
      children: [makeWordParagraph(formatDisplayValue(text), { size: 12, alignment: d.AlignmentType.CENTER, after: 0 })]
    });
  }

  function buildWordSignaturesTable(data) {
    const d = window.docx;
    const signatureRows = [
      [
        buildWordSignatureCell('المفتش الأول', data.inspector1Name, data.inspector1Id, data.signatures.inspector1),
        buildWordSignatureCell('المفتش الثاني', data.inspector2Name, data.inspector2Id, data.signatures.inspector2),
        buildWordSignatureCell('صاحب المنشأة أو المسؤول', data.ownerName, data.ownerId, data.signatures.owner, data.ownerTitle)
      ]
    ];

    return new d.Table({
      rows: signatureRows.map(rowCells => new d.TableRow({ children: rowCells }))
    });
  }

  function buildWordSignatureCell(title, name, idNumber, signatureDataUrl, extraTitle) {
    const d = window.docx;
    const children = [
      makeWordParagraph(title, { size: 20, bold: true, alignment: d.AlignmentType.CENTER, after: 40 })
    ];

    if (extraTitle) {
      children.push(makeWordParagraph(`${formatDisplayValue(extraTitle)} :الصفة`, { size: 12, alignment: d.AlignmentType.RIGHT, after: 40 }));
    }

    children.push(makeWordParagraph(`${formatDisplayValue(name)} :الاسم`, { size: 12, after: 20 }));
    children.push(makeWordParagraph(`${formatDisplayValue(idNumber)} :رقم الهوية`, { size: 12, after: 40 }));

    if (signatureDataUrl) {
      children.push(new d.Paragraph({
        alignment: d.AlignmentType.CENTER,
        children: [
          new d.ImageRun({
            data: signatureDataUrl,
            transformation: { width: 140, height: 45 }
          })
        ]
      }));
    } else {
      children.push(makeWordParagraph('____________________', { size: 20, alignment: d.AlignmentType.CENTER, after: 0 }));
    }

    return new d.TableCell({ children });
  }

  function buildWordBodyRows(data) {
    return [
      ...buildWordHeaderRows(data),
      ...buildWordVisitRows(data),
      ...buildWordFacilityRows(data),
      ...buildWordRepresentativeRows(data),
      ...buildWordSamplesRows(Array.isArray(data.samples) ? data.samples : [], data),
      ...buildWordSignatureRows(data)
    ];
  }

  function buildWordHeaderRows(data) {
    const d = window.docx;
    const referenceDigits = buildWordReferenceDigits(data.refNumber);

    return [
      makeWordTableRow([
        makeWordTextCell('محضر سحب عينات', {
          columnSpan: WORD_TABLE_COLUMN_COUNT,
          fill: WORD_SECTION_FILL,
          alignment: d.AlignmentType.CENTER,
          bold: true,
          size: 24,
          color: 'FFFFFF'
        })
      ]),
      makeWordTableRow([
        makeWordTextCell('الرقم المرجعي:', {
          columnSpan: 3,
          fill: WORD_SECTION_FILL,
          alignment: d.AlignmentType.CENTER,
          bold: true,
          size: 32,
          color: 'FFFFFF'
        }),
        ...buildWordReferenceDigitCells(referenceDigits),
      ])
    ];
  }

  function buildWordReferenceDigits(value) {
    const digitsOnly = String(value ?? '').replace(/\D/g, '').slice(0, 13);

    return Array.from({ length: 13 }, (_, index) => digitsOnly[index] || '');
  }

  function buildWordReferenceDigitCells(digits) {
    const d = window.docx;
    const spans = [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];

    return spans.map((span, index) => makeWordTextCell(index < digits.length ? digits[index] : '', {
      columnSpan: span,
      fill: WORD_CELL_FILL,
      alignment: d.AlignmentType.CENTER,
      bold: true,
      size: 32,
      color: WORD_TEXT_COLOR
    }));
  }

  function buildWordVisitRows(data) {
    return [
      buildWordSectionBandRow('بيانات الزيارة'),
      buildWordFieldRow([
        { label: 'اليوم', labelSpan: 2, valueSpan: 5, value: data.visitDay },
        { label: 'التاريخ', labelSpan: 2, valueSpan: 5, value: formatDateForDisplay(data.visitDate) },
        { label: 'الوقت', labelSpan: 2, valueSpan: 5, value: formatTimeForDisplay(data.visitTime) },
        { label: 'المنطقة', labelSpan: 2, valueSpan: 6, value: data.region }
      ], { trailingSpan: 0 }),
      buildWordFieldRow([
        { label: 'المدينة', labelSpan: 2, valueSpan: 5, value: data.city },
        { label: 'الحي', labelSpan: 2, valueSpan: 5, value: data.district },
        { label: 'الشارع', labelSpan: 2, valueSpan: 5, value: data.street },
        { label: 'الإحداثيات', labelSpan: 2, valueSpan: 6, value: data.coordinates }
      ], { trailingSpan: 0 })
    ];
  }

  function buildWordFacilityRows(data) {
    return [
      buildWordSectionBandRow('بيانات المنشأة'),
      buildWordFieldRow([
        { label: 'اسم المنشأة', labelSpan: 3, valueSpan: 8, value: data.facilityName },
        { label: 'رقم المنشأة الموحد', labelSpan: 3, valueSpan: 6, value: data.facilityUnifiedNo },
        { label: 'حالة السجل التجاري', labelSpan: 3, valueSpan: 6, value: data.crStatus }
      ], { trailingSpan: 0 }),
      buildWordFieldRow([
        { label: 'نوع المنشأة', labelSpan: 3, valueSpan: 11, value: data.facilityType, kind: 'choices', choices: ['فرد', 'مؤسسة', 'شركة'] },
        { label: 'نوع الهوية', labelSpan: 3, valueSpan: 12, value: data.idType, kind: 'choices', choices: ['هوية وطنية', 'إقامة', 'سجل تجاري'] }
      ], { trailingSpan: 0 })
    ];
  }

  function buildWordRepresentativeRows(data) {
    return [
      buildWordSectionBandRow('بيانات ممثل المنشأة'),
      buildWordFieldRow([
        { label: 'الاسم', labelSpan: 2, valueSpan: 5, value: data.repName },
        { label: 'رقم السجل المدني', labelSpan: 3, valueSpan: 8, value: data.repCivilId },
        { label: 'رقم الجوال', labelSpan: 3, valueSpan: 8, value: data.repPhone }
      ]),
      buildWordFieldRow([
        { label: 'الصفة', labelSpan: 3, valueSpan: 11, value: data.repTitle },
        { label: 'سند الصفة', labelSpan: 3, valueSpan: 12, value: data.repAuthority }
      ], { trailingSpan: 0 })
    ];
  }

  function buildWordSamplesRows(samples, data) {
    const exportSamples = normalizeSamplesForExport(samples);

    return [
      buildWordSectionBandRow('جدول العينات المسحوبة'),
      ...buildWordSampleHeaderRows(),
      ...exportSamples.map(buildWordSampleDataRow),
      buildWordSampleSummaryRow(data)
    ];
  }

  function buildWordSampleHeaderRows() {
    const d = window.docx;

    return [
      makeWordTableRow([
        makeWordTextCell('#', { columnSpan: 1, rowSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 21, color: 'FFFFFF' }),
        makeWordTextCell('مصدر العينة', { columnSpan: 3, rowSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 21, color: 'FFFFFF' }),
        makeWordTextCell('المنتج', { columnSpan: 4, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 21, color: 'FFFFFF' }),
        makeWordTextCell('السعة الإجمالية والكمية المتواجدة', { columnSpan: 8, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 21, color: 'FFFFFF' }),
        makeWordTextCell('العينات المسحوبة', { columnSpan: 6, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 21, color: 'FFFFFF' }),
        makeWordTextCell('عينة الاستبقاء', { columnSpan: 2, rowSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 21, color: 'FFFFFF' }),
        makeWordTextCell('إيضاحات', { columnSpan: 5, rowSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 21, color: 'FFFFFF' })
      ], { tableHeader: true }),
      makeWordTableRow([
        makeWordCell([
          makeWordParagraph('نوع المنتج', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' }),
        ], { columnSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, verticalAlign: d.VerticalAlign.CENTER }),
        makeWordCell([
          makeWordParagraph('طبيعة الاستخدام', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' }),
        ], { columnSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, verticalAlign: d.VerticalAlign.CENTER }),
        makeWordCell([
          makeWordParagraph('السعة الإجمالية', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' }),
        ], { columnSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, verticalAlign: d.VerticalAlign.CENTER }),
        makeWordCell([
          makeWordParagraph('وسيلة القياس', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' }),
          makeWordParagraph('(الإجمالية)', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' })
        ], { columnSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, verticalAlign: d.VerticalAlign.CENTER }),
        makeWordCell([
          makeWordParagraph('الكمية المتواجدة', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' }),
        ], { columnSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, verticalAlign: d.VerticalAlign.CENTER }),
        makeWordCell([
          makeWordParagraph('وسيلة القياس', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' }),
          makeWordParagraph('(المتواجدة)', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' })
        ], { columnSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, verticalAlign: d.VerticalAlign.CENTER }),
        makeWordCell([
          makeWordParagraph('حجم العبوة', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' }),
        ], { columnSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, verticalAlign: d.VerticalAlign.CENTER }),
        makeWordCell([
          makeWordParagraph('منطقة السحب', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' }),
        ], { columnSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, verticalAlign: d.VerticalAlign.CENTER }),
        makeWordCell([
          makeWordParagraph('عدد العبوات', { size: 20, bold: true, alignment: d.AlignmentType.CENTER, color: 'FFFFFF' }),
        ], { columnSpan: 2, fill: WORD_HEADER_FILL, alignment: d.AlignmentType.CENTER, verticalAlign: d.VerticalAlign.CENTER })
      ], { tableHeader: true })
    ];
  }

  function buildWordSampleDataRow(sample) {
    const d = window.docx;
    const fill = sample.isPlaceholder ? WORD_PLACEHOLDER_FILL : WORD_CELL_FILL;
    const textColor = sample.isPlaceholder ? WORD_MUTED_COLOR : WORD_TEXT_COLOR;

    const cells = [
      makeWordTextCell(sample.index, { columnSpan: 1, fill, alignment: d.AlignmentType.CENTER, bold: true, size: 21, color: textColor }),
      makeWordSampleValueCell(sample.source, { columnSpan: 3, fill, placeholder: sample.isPlaceholder, color: textColor }),
      makeWordChoiceListCell(sample.productType, PRODUCT_TYPES, { columnSpan: 2, fill, color: textColor }),
      makeWordChoiceListCell(sample.usageType, USAGE_TYPES, { columnSpan: 2, fill, color: textColor }),
      makeWordSampleValueCell(sample.totalCapacity, { columnSpan: 2, fill, placeholder: sample.isPlaceholder, color: textColor }),
      makeWordChoiceListCell(sample.totalMethod, MEASUREMENT_METHODS, { columnSpan: 2, fill, color: textColor }),
      makeWordSampleValueCell(sample.presentQuantity, { columnSpan: 2, fill, placeholder: sample.isPlaceholder, color: textColor }),
      makeWordChoiceListCell(sample.presentMethod, MEASUREMENT_METHODS, { columnSpan: 2, fill, color: textColor }),
      makeWordChoiceListCell(sample.packSize, PACK_SIZE_CHOICES, { columnSpan: 2, fill, color: textColor, includeOther: true }),
      makeWordSampleValueCell(sample.sampleArea, { columnSpan: 2, fill, placeholder: sample.isPlaceholder, color: textColor }),
      makeWordSampleValueCell(sample.containerCount, { columnSpan: 2, fill, placeholder: sample.isPlaceholder, color: textColor }),
      makeWordRetentionCell(sample, { columnSpan: 2, fill, color: textColor }),
      makeWordSampleValueCell(sample.notes, { columnSpan: 5, fill, placeholder: sample.isPlaceholder, color: textColor, alignment: d.AlignmentType.RIGHT, lines: 3, verticalAlign: d.VerticalAlign.TOP, size: 20 })
    ];

    // Apply diagonal strikethrough borders to all cells in placeholder (empty) rows
    if (sample.isPlaceholder) {
      cells.forEach(cell => injectDiagonalBorders(cell));
    }

    return makeWordTableRow(cells);
  }

  function makeWordSampleValueCell(text, options = {}) {
    const d = window.docx;
    const value = String(text ?? '').trim();

    if (!value && options.placeholder) {
      const lines = options.lines ?? 1;
      const paragraphs = Array.from({ length: lines }, () => makeWordParagraph('....................', {
        size: options.size ?? 16,
        alignment: options.alignment ?? d.AlignmentType.CENTER,
        color: options.color ?? WORD_MUTED_COLOR,
        after: 0
      }));

      return makeWordCell(paragraphs, {
        size: 21,
        columnSpan: options.columnSpan ?? 1,
        fill: options.fill ?? WORD_PLACEHOLDER_FILL,
        alignment: options.alignment ?? d.AlignmentType.CENTER,
        verticalAlign: options.verticalAlign ?? d.VerticalAlign.CENTER
      });
    }

    return makeWordTextCell(value, {
      columnSpan: options.columnSpan ?? 1,
      fill: options.fill ?? WORD_CELL_FILL,
      alignment: options.alignment ?? d.AlignmentType.CENTER,
      verticalAlign: options.verticalAlign ?? d.VerticalAlign.CENTER,
      size: 21,
      color: options.color ?? WORD_TEXT_COLOR
    });
  }

  function makeWordRetentionCell(sample, options = {}) {
    const d = window.docx;
    const selectedChoice = sample.retentionSizeChoice || '';
    const selectedOther = selectedChoice === 'أخرى';
    const otherValue = selectedOther ? (sample.retentionOtherSize || sample.retentionSize || '') : '';
    const countValue = String(sample.retentionCount || '').trim();
    const paragraphs = [
      makeWordParagraph('حجم العبوات:', { size: 20, alignment: d.AlignmentType.RIGHT, color: options.color ?? WORD_TEXT_COLOR, after: 0 }),
      makeWordParagraph(`${selectedChoice === '1 لتر' ? '☑' : '☐'} 1 لتر`, { size: 20, alignment: d.AlignmentType.RIGHT, color: options.color ?? WORD_TEXT_COLOR, after: 0 }),
      makeWordParagraph(`${selectedOther ? '☑' : '☐'} أخرى ${otherValue || '...............'}`, { size: 20, alignment: d.AlignmentType.RIGHT, color: options.color ?? WORD_TEXT_COLOR, after: 0 }),
      makeWordParagraph('عدد العبوات:', { size: 20, alignment: d.AlignmentType.RIGHT, color: options.color ?? WORD_TEXT_COLOR, after: 0 }),
      makeWordParagraph(`( ${countValue || ' '} ) عبوة`, { size: 20, alignment: d.AlignmentType.RIGHT, color: options.color ?? WORD_TEXT_COLOR, after: 0 })
    ];

    return makeWordCell(paragraphs, {
      columnSpan: options.columnSpan ?? 1,
      fill: options.fill ?? WORD_CELL_FILL,
      alignment: d.AlignmentType.RIGHT,
      verticalAlign: options.verticalAlign ?? d.VerticalAlign.TOP
    });
  }

  function buildWordSampleSummaryRow(data) {
    const d = window.docx;

    return makeWordTableRow([
      makeWordCell([
        makeWordParagraph(`إجمالي عدد المصدر / المصادر: ${formatDisplayValue(data.totalSources)} وتم سحب عينات من المصدر/المصادر رقم: ${formatDisplayValue(data.sampledSourceNos)} المشار اليه/إليها في الجدول أعلاه`, { size: 18, bold: true, alignment: d.AlignmentType.LEFT, color: WORD_TEXT_COLOR, after: 14 }),
      ], { columnSpan: WORD_TABLE_COLUMN_COUNT, fill: WORD_CELL_FILL, alignment: d.AlignmentType.RIGHT, verticalAlign: d.VerticalAlign.TOP })
    ]);
  }

  function buildWordSignatureRows(data) {
    const d = window.docx;

    return [
      buildWordSectionBandRow('التوقيعات'),
      makeWordTableRow([
        makeWordTextCell('المفتش الأول', { columnSpan: 9, fill: WORD_SECTION_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 18, color: 'FFFFFF' }),
        makeWordTextCell('المفتش الثاني', { columnSpan: 9, fill: WORD_SECTION_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 18, color: 'FFFFFF' }),
        makeWordTextCell('صاحب المنشأة أو المسؤول', { columnSpan: 11, fill: WORD_SECTION_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 18, color: 'FFFFFF' })
      ]),
      buildWordSignatureInfoRow([
        // { blankSpan: 9 },
        // { blankSpan: 9 },
        { label: 'الاسم', value: data.inspector1Name, labelSpan: 3, valueSpan: 9 },
        { label: 'الاسم', value: data.inspector2Name, labelSpan: 3, valueSpan: 9 },
        { label: 'الصفة', value: data.ownerTitle, labelSpan: 4, valueSpan: 11 }
      ]),
      // buildWordSignatureInfoRow([
      //   { label: 'الاسم', value: data.ownerName, labelSpan: 4, valueSpan: 7 }
      // ]),
      buildWordSignatureInfoRow([
        { label: 'رقم الهوية', value: data.inspector1Id, labelSpan: 3, valueSpan: 9 },
        { label: 'رقم الهوية', value: data.inspector2Id, labelSpan: 3, valueSpan: 9 },
        { label: 'رقم الهوية', value: [data.ownerName, data.ownerId], labelSpan: 4, valueSpan: 11, kind: 'owner' }
      ]),
      buildWordSignatureInfoRow([
        { label: 'التوقيع', value: data.signatures.inspector1, labelSpan: 3, valueSpan: 6, kind: 'signature' },
        { label: 'التوقيع', value: data.signatures.inspector2, labelSpan: 3, valueSpan: 6, kind: 'signature' },
        { label: 'التوقيع', value: data.signatures.owner, labelSpan: 4, valueSpan: 7, kind: 'signature' }
      ])
    ];
  }

  function buildWordSignatureInfoRow(configs) {
    const d = window.docx;
    const cells = [];

    configs.forEach(config => {
      if (config.blankSpan) {
        cells.push(makeWordBlankCell(config.blankSpan, WORD_CELL_FILL));
        return;
      }


      if (config.kind === 'signature') {
        cells.push(makeWordTextCell(config.label, {
          columnSpan: config.labelSpan,
          fill: WORD_SECTION_FILL,
          alignment: d.AlignmentType.CENTER,
          bold: true,
          size: 21,
          color: 'FFFFFF',
        }));
        cells.push(buildWordSignatureValueCell(config.value, { columnSpan: config.valueSpan }));
        return;
      }
      
      if (config.kind === 'owner') {
        cells.push(
          new d.TableCell({
            columnSpan: config.valueSpan,
            shading: {
              fill: WORD_CELL_FILL,
            },
            children: [
              new d.Paragraph({
                alignment: d.AlignmentType.LEFT,
                bidirectional: true,
                children: [
                  new d.TextRun({
                    text: `الاسم/ ${config.value[0]}`,
                    // bold: true,
                    size: 21,
                    color: WORD_TEXT_COLOR,
                  }),

                  new d.TextRun({
                    break: 1,
                  }),

                  new d.TextRun({
                    text: `رقم الهوية/ ${config.value[1]}`,
                    // bold: true,
                    size: 21,
                    color: WORD_TEXT_COLOR,
                  }),
                ],
              }),
            ],
          })
        );
        return;
      }

      cells.push(makeWordTextCell(`${config.label}/ ${config.value}`, {
        columnSpan: config.valueSpan,
        fill: WORD_CELL_FILL,
        alignment: d.AlignmentType.LEFT,
        size: 21,
        color: WORD_TEXT_COLOR
      }));
    });

    return makeWordTableRow(cells);
  }

  function buildWordSignatureValueCell(signatureDataUrl, options = {}) {
    const d = window.docx;

    if (!signatureDataUrl) {
      return makeWordPlaceholderCell(options.columnSpan ?? 1);
    }

    return makeWordCell([
      new d.Paragraph({
        alignment: d.AlignmentType.CENTER,
        bidirectional: true,
        spacing: { after: 0, before: 0 },
        shading: {
          fill: "FFFFFF", // لون أبيض
          type: d.ShadingType.SOLID,
        },
        children: [
          new d.ImageRun({
            data: signatureDataUrl,
            transformation: { width: 180, height: 56 }
          })
        ]
      })
    ], {
      columnSpan: options.columnSpan ?? 1,
      fill: WORD_CELL_FILL,
      alignment: d.AlignmentType.CENTER,
      verticalAlign: d.VerticalAlign.CENTER
    });
  }

  function buildWordSignatureBlock(title, name, idNumber, signatureDataUrl, extraTitle) {
    const d = window.docx;
    const children = [
      makeWordParagraph(title, { size: 18, bold: true, alignment: d.AlignmentType.CENTER, color: WORD_SECTION_FILL, after: 14 })
    ];

    if (extraTitle) {
      children.push(makeWordParagraph(`${formatDisplayValue(extraTitle)} :الصفة`, { size: 18, alignment: d.AlignmentType.LEFT, color: WORD_MUTED_COLOR, after: 8 }));
    }

    children.push(makeWordParagraph(`${formatDisplayValue(name)} :الاسم`, { size: 18, alignment: d.AlignmentType.LEFT, color: WORD_TEXT_COLOR, after: 6 }));
    children.push(makeWordParagraph(`${formatDisplayValue(idNumber)} :رقم الهوية`, { size: 18, alignment: d.AlignmentType.LEFT, color: WORD_TEXT_COLOR, after: 10 }));
    children.push(makeWordParagraph('التوقيع', { size: 12, alignment: d.AlignmentType.CENTER, color: WORD_MUTED_COLOR, after: 6 }));

    if (signatureDataUrl) {
      children.push(new d.Paragraph({
        alignment: d.AlignmentType.CENTER,
        verticalAlign: d.VerticalAlign.BOTTOM,
        bidirectional: true,
        spacing: { after: 0, before: 0 },
        shading: {
          fill: "FFFFFF", // لون أبيض
          type: d.ShadingType.SOLID,
        },
        children: [
          new d.ImageRun({
            data: signatureDataUrl,
            transformation: { width: 240, height: 84 },
          })
        ]
      }));
    } else {
      children.push(makeWordParagraph('____________________', { size: 21, alignment: d.AlignmentType.CENTER, after: 0 }));
    }

    return children;
  }

  function buildWordSectionBandRow(title) {
    const d = window.docx;

    return makeWordTableRow([
      makeWordTextCell(title, { columnSpan: WORD_TABLE_COLUMN_COUNT, fill: WORD_SECTION_FILL, alignment: d.AlignmentType.CENTER, bold: true, size: 22, color: 'FFFFFF' })
    ]);
  }

  function buildWordFieldRow(fields, options = {}) {
    const d = window.docx;
    const cells = [];

    fields.forEach(field => {
      cells.push(makeWordTextCell(field.label, {
        columnSpan: field.labelSpan,
        fill: field.labelFill ?? WORD_SECTION_FILL,
        alignment: field.labelAlignment ?? d.AlignmentType.CENTER,
        bold: field.labelBold ?? true,
        size: field.labelSize ?? 18,
        color: field.labelColor ?? 'FFFFFF',
        verticalAlign: field.verticalAlign ?? d.VerticalAlign.CENTER
      }));

      let valueContent;
      if (field.kind === 'choices') {
        valueContent = [makeWordChoiceParagraph(field.value, field.choices, { alignment: field.valueAlignment ?? d.AlignmentType.CENTER, size: field.valueSize ?? 16 })];
      } else if (field.kind === 'paragraphs') {
        valueContent = field.valueParagraphs;
      } else {
        valueContent = field.value;
      }

      cells.push(makeWordCell(valueContent, {
        columnSpan: field.valueSpan,
        fill: field.valueFill ?? WORD_CELL_FILL,
        alignment: field.valueAlignment ?? (field.kind === 'choices' ? d.AlignmentType.CENTER : d.AlignmentType.LEFT),
        size: field.valueSize ?? 18,
        color: field.valueColor ?? WORD_TEXT_COLOR,
        verticalAlign: field.valueVerticalAlign ?? d.VerticalAlign.CENTER
      }));
    });

    if (options.trailingSpan) {
      cells.push(makeWordBlankCell(options.trailingSpan, options.trailingFill ?? WORD_CELL_FILL));
    }

    return makeWordTableRow(cells, options.rowOptions);
  }

  function makeWordTable(rows) {
    const d = window.docx;
    return new d.Table({
      rows,
      alignment: d.AlignmentType.RIGHT,
      visuallyRightToLeft: true,
      width: { size: WORD_TABLE_WIDTH, type: d.WidthType.DXA },
      layout: d.TableLayoutType.FIXED,
      columnWidths: WORD_TABLE_COLUMN_WIDTHS,
      margins: {
        top: 60,
        bottom: 60,
        left: 60,
        right: 60
      },
      borders: createWordTableBorders(d)
    });
  }

  function createWordTableBorders(d) {
    const border = { style: d.BorderStyle.SINGLE, size: 4, color: WORD_BORDER_COLOR };
    return {
      top: border,
      bottom: border,
      left: border,
      right: border,
      insideHorizontal: border,
      insideVertical: border
    };
  }

  function makeWordTableRow(cells, options = {}) {
    const d = window.docx;
    return new d.TableRow({
      children: cells,
      cantSplit: options.cantSplit ?? true,
      tableHeader: options.tableHeader ?? false
    });
  }

  function makeWordTextCell(text, options = {}) {
    return makeWordCell(formatDisplayValue(text), options);
  }

  function makeWordBlankCell(columnSpan = 1, fill = WORD_CELL_FILL) {
    return makeWordCell('', {
      columnSpan,
      fill,
      size: 1,
      color: fill
    });
  }

  function makeWordPlaceholderCell(columnSpan = 1, options = {}) {
    const d = window.docx;
    return makeWordCell([
      makeWordParagraph(options.text ?? '', {
        size: options.size ?? 16,
        alignment: options.alignment ?? d.AlignmentType.CENTER,
        color: options.color ?? WORD_MUTED_COLOR,
        after: 0
      })
    ], {
      columnSpan,
      fill: options.fill ?? WORD_PLACEHOLDER_FILL,
      alignment: options.alignment ?? d.AlignmentType.CENTER,
      verticalAlign: options.verticalAlign ?? d.VerticalAlign.CENTER
    });
  }

  function makeWordCell(content, options = {}) {
    const d = window.docx;
    const children = Array.isArray(content)
      ? content
      : [makeWordParagraph(content, {
        size: options.size ?? 18,
        bold: Boolean(options.bold),
        color: options.color ?? WORD_TEXT_COLOR,
        alignment: options.alignment ?? d.AlignmentType.RIGHT,
        after: options.after ?? 0,
        before: options.before ?? 0,
        font: options.font
      })];

    return new d.TableCell({
      columnSpan: options.columnSpan ?? 1,
      rowSpan: options.rowSpan,
      shading: options.fill ? { fill: options.fill, color: 'auto', type: d.ShadingType.CLEAR } : undefined,
      verticalAlign: options.verticalAlign ?? d.VerticalAlign.CENTER,
      margins: options.margins,
      children
    });
  }

  /**
   * Injects diagonal borders (tl2br and tr2bl) into a TableCell.
   *
   * docx.js does NOT expose diagonal borders in its public API.
   * The OOXML spec defines them as <w:tl2br> and <w:tr2bl> inside <w:tcBorders>.
   *
   * WHY monkey-patching prepForXml is necessary:
   *   docx.js internally checks `comp instanceof BaseXmlComponent` before calling
   *   prepForXml on children. Duck-typed objects with a prepForXml method will NOT
   *   have it called — they get serialized as raw garbage, corrupting the .docx.
   *
   * Strategy:
   *   We monkey-patch the prepForXml() method on the cell's TableCellProperties
   *   (w:tcPr). After the original serialization produces the final XML object tree,
   *   we post-process it to inject the diagonal border entries into the serialized
   *   w:tcBorders array. This avoids all instanceof issues.
   */
  function injectDiagonalBorders(cell, options = {}) {
    const style = options.style ?? 'single';
    const size = String(options.size ?? 6);
    const color = options.color ?? '999999';
    const space = String(options.space ?? 0);

    // The final serialized XML objects to inject
    const tl2brXml = { 'w:tl2br': { _attr: { 'w:val': style, 'w:sz': size, 'w:color': color, 'w:space': space } } };
    const tr2blXml = { 'w:tr2bl': { _attr: { 'w:val': style, 'w:sz': size, 'w:color': color, 'w:space': space } } };

    // Navigate to TableCellProperties (w:tcPr) — always root[0] of a TableCell
    const tcPr = cell.root?.[0];
    if (!tcPr || typeof tcPr.prepForXml !== 'function') {
      return cell;
    }

    // Monkey-patch prepForXml to post-process the serialized output
    const originalPrepForXml = tcPr.prepForXml.bind(tcPr);
    tcPr.prepForXml = function (context) {
      const result = originalPrepForXml(context);
      if (!result || !result['w:tcPr']) {
        return result;
      }

      let tcPrChildren = result['w:tcPr'];

      // Ensure we have a mutable array to work with.
      // prepForXml returns: EMPTY_OBJECT if empty, single {_attr} if 1 attr-child, or array.
      if (!Array.isArray(tcPrChildren)) {
        tcPrChildren = (tcPrChildren && typeof tcPrChildren === 'object' && Object.keys(tcPrChildren).length > 0)
          ? [tcPrChildren]
          : [];
        result['w:tcPr'] = tcPrChildren;
      }

      // Look for an existing w:tcBorders entry in the serialized array
      const bordersEntry = tcPrChildren.find(function (child) {
        return child && typeof child === 'object' && 'w:tcBorders' in child;
      });

      if (bordersEntry) {
        // Append diagonal borders to the existing w:tcBorders children
        let borders = bordersEntry['w:tcBorders'];
        if (Array.isArray(borders)) {
          borders.push(tl2brXml, tr2blXml);
        } else if (borders && typeof borders === 'object' && Object.keys(borders).length > 0) {
          bordersEntry['w:tcBorders'] = [borders, tl2brXml, tr2blXml];
        } else {
          bordersEntry['w:tcBorders'] = [tl2brXml, tr2blXml];
        }
      } else {
        // No existing borders — create a new w:tcBorders element
        tcPrChildren.push({ 'w:tcBorders': [tl2brXml, tr2blXml] });
      }

      return result;
    };

    return cell;
  }

  function makeWordParagraphFromRuns(runs, options = {}) {
    const d = window.docx;
    return new d.Paragraph({
      alignment: options.alignment ?? d.AlignmentType.RIGHT,
      bidirectional: options.bidirectional ?? true,
      spacing: {
        before: options.before ?? 0,
        after: options.after ?? 0
      },
      children: runs
    });
  }

  function makeWordRun(text, options = {}) {
    return new window.docx.TextRun({
      text: String(text ?? ''),
      bold: Boolean(options.bold),
      size: options.size ?? 18,
      color: options.color ?? WORD_TEXT_COLOR,
      font: options.font ?? 'Traditional Arabic'
    });
  }

  function makeWordChoiceParagraph(selectedValue, choices, options = {}) {
    const d = window.docx;
    const runs = [];
    const selected = selectedValue ?? '';
    const textSize = options.size ?? 16;

    choices.forEach((choice, index) => {
      const active = choice === selected;

      if (index > 0) {
        runs.push(makeWordRun('   ', { size: textSize }));
      }

      runs.push(makeWordRun(active ? '☑ ' : '☐ ', {
        font: 'Segoe UI Symbol',
        size: textSize,
        color: options.markColor ?? WORD_MUTED_COLOR
      }));

      runs.push(makeWordRun(choice, {
        size: textSize,
        bold: active,
        // color: active ? WORD_TITLE_COLOR : WORD_TEXT_COLOR
        color: WORD_TEXT_COLOR
      }));
    });

    return makeWordParagraphFromRuns(runs, {
      alignment: options.alignment ?? d.AlignmentType.RIGHT,
      bidirectional: options.bidirectional ?? true,
      after: options.after ?? 0,
      before: options.before ?? 0
    });
  }

  function makeWordChoiceListCell(selectedValue, choices, options = {}) {
    const d = window.docx;
    const selected = String(selectedValue ?? '').trim();
    const includeOther = Boolean(options.includeOther);
    const otherLabel = options.otherLabel ?? 'أخرى';
    const otherValue = options.otherValue ?? resolveOtherOptionValue(selected, choices);
    const paragraphs = choices.map(choice => {
      const isActive = choice === selected;
      const runs = [];

      runs.push(makeWordRun(isActive ? '☑ ' : '☐ ', {
        font: 'Segoe UI Symbol',
        size: options.markSize ?? 24,
        bold: isActive,
        color: options.color ?? WORD_TEXT_COLOR
      }));

      runs.push(makeWordRun(choice, {
        size: options.size ?? 21,
        color: options.color ?? WORD_TEXT_COLOR,
        font: options.font ?? 'Traditional Arabic'
      }));

      return makeWordParagraphFromRuns(runs, {
        alignment: options.alignment ?? d.AlignmentType.RIGHT,
        bidirectional: options.bidirectional ?? true,
        after: 0,
        before: 0
      });
    });

    if (includeOther) {
      const otherActive = Boolean(otherValue);
      const otherRuns = [
        makeWordRun(otherActive ? '☑ ' : '☐ ', {
          font: 'Segoe UI Symbol',
          size: options.markSize ?? 16,
          bold: otherActive,
          color: options.color ?? WORD_TEXT_COLOR
        }),
        makeWordRun(`${otherLabel} ${otherValue || '...............'}`, {
          size: options.size ?? 16,
          color: options.color ?? WORD_TEXT_COLOR,
          font: options.font ?? 'Traditional Arabic'
        })
      ];

      paragraphs.push(makeWordParagraphFromRuns(otherRuns, {
        alignment: options.alignment ?? d.AlignmentType.RIGHT,
        bidirectional: options.bidirectional ?? true,
        after: 0,
        before: 0
      }));
    }

    return makeWordCell(paragraphs, {
      columnSpan: options.columnSpan ?? 1,
      fill: options.fill ?? WORD_CELL_FILL,
      alignment: options.alignment ?? d.AlignmentType.RIGHT,
      verticalAlign: options.verticalAlign ?? d.VerticalAlign.TOP
    });
  }

  async function waitForFonts() {
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      try {
        await document.fonts.ready;
      } catch (error) {
        // Ignore font loading failures; the export can still proceed.
      }
    }
  }

  function generateFileName(extension) {
    const date = new Date();
    const stamp = [
      String(date.getFullYear()),
      padNumber(date.getMonth() + 1),
      padNumber(date.getDate())
    ].join('-');

    return `محضر-سحب-عينات-${stamp}.${extension}`;
  }

  function padNumber(number) {
    return String(number).padStart(2, '0');
  }

  function showLoading(message) {
    if (els.loadingText) {
      els.loadingText.textContent = message;
    }

    if (els.loadingOverlay) {
      els.loadingOverlay.classList.remove('hidden');
    }
  }

  function hideLoading() {
    if (els.loadingOverlay) {
      els.loadingOverlay.classList.add('hidden');
    }
  }

  function showToast(message, type = 'info', duration = 3200) {
    if (!els.toastContainer) {
      return;
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.style.animation = 'fadeOut .25s ease forwards';
      window.setTimeout(() => toast.remove(), 240);
    }, duration);
  }

  async function ensureExternalLibrary(globalName, sources) {
    if (window[globalName]) {
      return window[globalName];
    }

    if (!libraryPromises[globalName]) {
      libraryPromises[globalName] = (async () => {
        for (const source of sources) {
          try {
            await loadScript(source);
            if (window[globalName]) {
              return window[globalName];
            }
          } catch (error) {
            // Try the next source.
          }
        }

        return null;
      })();
    }

    return libraryPromises[globalName];
  }

  function loadScript(source) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-dynamic-src="${source}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error(`Failed to load ${source}`)), { once: true });
        if (window.docx || window.html2pdf) {
          resolve();
        }
        return;
      }

      const script = document.createElement('script');
      script.src = source;
      script.async = true;
      script.dataset.dynamicSrc = source;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load ${source}`));
      document.head.appendChild(script);
    });
  }

  function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function resetForm() {
    els.form.reset();
    els.samplesBody.innerHTML = '';
    state.sampleIdCounter = 0;
    renderInitialSampleRow();

    document.querySelectorAll('.sig-canvas').forEach(canvas => {
      const context = canvas.getContext('2d');
      context.clearRect(0, 0, canvas.width, canvas.height);
      updateSignatureHint(canvas);
    });

    applyCurrentDateTimeDefaults();
    syncFooterCounters();
    closePreview();
    updatePreviewOverlay();
    showToast('تم إعادة تعيين النموذج.', 'success');
  }

  function parseDateInputValue(value) {
    if (!value) {
      return null;
    }

    const parts = value.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return null;
    }

    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function formatDateForInput(date) {
    return [
      date.getFullYear(),
      padNumber(date.getMonth() + 1),
      padNumber(date.getDate())
    ].join('-');
  }

  function formatTimeForInput(date) {
    return [padNumber(date.getHours()), padNumber(date.getMinutes())].join(':');
  }

  function formatDateForDisplay(value) {
    const date = parseDateInputValue(value);
    if (!date) {
      return '—';
    }

    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  }

  function formatTimeForDisplay(value) {
    if (!value) {
      return '—';
    }

    return value;
  }

  function formatArabicDateTime(date) {
    return new Intl.DateTimeFormat('ar-SA', {
      dateStyle: 'full',
      timeStyle: 'short'
    }).format(date);
  }

  function formatDisplayValue(value) {
    if (value === null || value === undefined) {
      return '—';
    }

    const text = String(value).trim();
    return text ? text : '—';
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})();