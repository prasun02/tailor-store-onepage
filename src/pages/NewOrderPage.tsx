import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Link as LinkIcon,
  Plus,
  Printer,
  ReceiptText,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useId, useRef, useState, type ChangeEvent, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { appBrand } from '../app/brand';
import { EmptyState } from '../components/ui/EmptyState';
import { Loading } from '../components/ui/Loading';
import { TextAreaField, TextField } from '../components/ui/FormField';
import { useCreateCustomer, useDuplicateCustomerPhone, useUpdateCustomer } from '../features/customers/customerHooks';
import type { Customer, CustomerListItem } from '../features/customers/customerService';
import { GarmentDesignModelSelector, GarmentDesignModelVisual } from '../features/design-models/GarmentDesignModelSelector';
import {
  getGarmentDesignModels,
  type GarmentDesignModel,
} from '../features/design-models/garmentDesignModels';
import { DesignSelectionModal } from '../features/design-selection/DesignSelectionModal';
import { DesignOptionThumbnail } from '../features/design-selection/DesignOptionThumbnail';
import { designAssetCandidatesForOption } from '../features/design-selection/designAssetResolver';
import { SelectedDesignSummary as SelectedDesignDetailsSummary } from '../features/design-selection/SelectedDesignSummary';
import {
  buildGarmentDesignModelSnapshot,
  designModelFromSnapshot,
  designSelectionEntriesFromSnapshot,
  designSummaryFromSnapshot,
  garmentDesignFamilyFromName,
  hasDesignModelSelection,
  hasDesignSelections,
  styleValuesFromDesignSnapshot,
} from '../features/design-selection/designSelectionUtils';
import type { SelectedDesignDetailsSnapshot } from '../features/design-selection/designSelectionTypes';
import type { GarmentDesign } from '../features/designs/types';
import { DynamicField } from '../features/measurements/components/DynamicField';
import { optionObjects } from '../features/measurements/components/display';
import { useMeasurementFields, useStyleFields } from '../features/measurements/configurationHooks';
import { validateFabricReferenceDetails, validateMeasurementDetails } from '../features/orders/orderFlowValidation';
import { createMeasurementVersion } from '../features/measurements/measurementService';
import { measurementSectionsForGarment, relevantMeasurementFields } from '../features/measurements/designAwareFields';
import {
  convertMeasurementValues,
  formatMeasurementUnit,
  measurementDisplayEntries,
  measurementUnitName,
} from '../features/measurements/measurementDisplay';
import type { GarmentType, MeasurementField, MeasurementSet } from '../features/measurements/types';
import { dueAfterAdvance, lineTotal, subtotal, totalAfterDiscount } from '../features/orders/orderCalculations';
import { useCreateOrder, useCustomerMeasurementsForOrder, useOrderCustomerSearch, useOrderWizardContext } from '../features/orders/orderHooks';
import { buildCreateOrderPayload } from '../features/orders/orderPayload';
import {
  emptyOrderItem,
  emptyOrderWizardValues,
  orderPriorities,
  orderWizardSchema,
  paymentMethods,
  type OrderItemFormValues,
  type OrderWizardValues,
} from '../features/orders/orderSchemas';
import { displayEntries } from '../features/orders/orderDisplayUtils';
import { GarmentPreviewCard } from '../features/preview/GarmentPreviewCard';
import { buildPreviewSummary, measurementValuesForItem, recordFromUnknown } from '../features/preview/previewUtils';
import { GarmentDesignPreview } from '../features/preview/GarmentDesignPreview';
import { uploadImageToStorage, validateImageFile } from '../features/uploads/imageUpload';
import { useShop } from '../features/shop/shopContext';
import { useSendOrderSms } from '../features/sms/smsHooks';
import type { MeasurementUnit } from '../types/database';
import { canAssignWorkers, canCreateOrders } from '../utils/authorization';
import { cn } from '../utils/cn';
import { formatCurrency, formatDate } from '../utils/format';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useAuth } from '../features/auth/authContext';

const steps = ['Garment Selection', 'Measurement', 'Notes & Design', 'Contact Details', 'Payment & Delivery', 'Preview', 'Confirm'];

type CustomerDraft = {
  name: string;
  phone: string;
  alternativePhone: string;
  email: string;
  address: string;
  notes: string;
};

const emptyCustomerDraft: CustomerDraft = {
  name: '',
  phone: '',
  alternativePhone: '',
  email: '',
  address: '',
  notes: '',
};

function draftKey(shopId: string | null, userId: string | null) {
  return `tailor-store-manager:new-order-draft:${shopId ?? 'unknown-shop'}:${userId ?? 'unknown-user'}:current`;
}

function newOrderItem(unit: MeasurementUnit): OrderItemFormValues {
  return { ...emptyOrderItem(), measurementMode: 'new', measurementUnit: unit };
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function NewOrderPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currentRole, currentShop, currentShopId } = useShop();
  const canCreate = canCreateOrders(currentRole);
  const canAssign = canAssignWorkers(currentRole);
  const defaultUnit = currentShop?.default_measurement_unit ?? 'inch';
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<OrderWizardValues>(() => ({
    ...emptyOrderWizardValues(),
    items: [newOrderItem(defaultUnit)],
  }));
  const [customerDraft, setCustomerDraft] = useState<CustomerDraft>(emptyCustomerDraft);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | CustomerListItem | null>(null);
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [flowError, setFlowError] = useState('');
  const [shouldPrintAfterCreate, setShouldPrintAfterCreate] = useState(false);
  const [draftStatus, setDraftStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [draftReady, setDraftReady] = useState(false);
  const sectionRefs = useRef<Record<number, HTMLElement | null>>({});
  const [uploadingFabricItemIds, setUploadingFabricItemIds] = useState<Set<string>>(() => new Set());
  const debouncedSearch = useDebouncedValue(search, 300);
  const contextQuery = useOrderWizardContext(currentShopId);
  const customerSearchQuery = useOrderCustomerSearch(currentShopId, debouncedSearch);
  const measurementsQuery = useCustomerMeasurementsForOrder(currentShopId, values.customerId || undefined);
  const allMeasurementFieldsQuery = useMeasurementFields(currentShopId, undefined, false);
  const duplicateQuery = useDuplicateCustomerPhone(currentShopId, customerDraft.phone, selectedCustomer?.id);
  const createCustomer = useCreateCustomer(currentShopId ?? '');
  const updateCustomer = useUpdateCustomer(currentShopId ?? '', selectedCustomer?.id ?? '');
  const createOrder = useCreateOrder(currentShopId ?? '');
  const sendOrderSms = useSendOrderSms(currentShopId ?? '');
  const measurements = measurementsQuery.data ?? [];
  const subtotalValue = subtotal(values.items);
  const totalValue = totalAfterDiscount(values.items, values.discountAmount);
  const dueValue = dueAfterAdvance(values);

  const selectedCustomerText = selectedCustomer
    ? `${selectedCustomer.name} (${selectedCustomer.customer_code})${selectedCustomer.phone ? ` - ${selectedCustomer.phone}` : ''}`
    : '';

  useEffect(() => {
    if (!currentShopId || !user?.id || draftReady) return;
    const rawDraft = window.localStorage.getItem(draftKey(currentShopId, user.id));
    if (rawDraft && window.confirm('Continue your previous order draft?')) {
      try {
        const parsed = JSON.parse(rawDraft) as { values?: OrderWizardValues; customerDraft?: CustomerDraft; selectedCustomer?: Customer | CustomerListItem | null };
        window.setTimeout(() => {
          if (parsed.values) setValues(parsed.values);
          if (parsed.customerDraft) setCustomerDraft(parsed.customerDraft);
          if (parsed.selectedCustomer) setSelectedCustomer(parsed.selectedCustomer);
        }, 0);
      } catch {
        window.localStorage.removeItem(draftKey(currentShopId, user.id));
      }
    }
    window.setTimeout(() => setDraftReady(true), 0);
  }, [currentShopId, draftReady, user?.id]);

  useEffect(() => {
    if (!currentShopId || !user?.id || !draftReady) return;
    const statusTimer = window.setTimeout(() => setDraftStatus('unsaved'), 0);
    const timer = window.setTimeout(() => {
      setDraftStatus('saving');
      window.localStorage.setItem(draftKey(currentShopId, user.id), JSON.stringify({ values, customerDraft, selectedCustomer }));
      setDraftStatus('saved');
    }, 500);
    return () => { window.clearTimeout(statusTimer); window.clearTimeout(timer); };
  }, [currentShopId, customerDraft, draftReady, selectedCustomer, user?.id, values]);

  if (!canCreate) {
    return <EmptyState icon={ShieldAlert} title="Order creation is restricted" message="Only owners, managers, and staff can create orders." />;
  }

  if (contextQuery.isLoading) {
    return <Loading label="Loading order setup" />;
  }

  if (contextQuery.isError || !contextQuery.data) {
    return <EmptyState icon={ShieldAlert} title="Could not load order setup" message={contextQuery.error?.message ?? 'Order setup could not be loaded.'} />;
  }

  const orderContext = contextQuery.data;

  function selectCustomer(customer: Customer | CustomerListItem) {
    setSelectedCustomer(customer);
    setCustomerDraft({
      name: customer.name,
      phone: customer.phone ?? '',
      alternativePhone: customer.alternative_phone ?? '',
      email: customer.email ?? '',
      address: customer.address ?? '',
      notes: customer.notes ?? '',
    });
    setValues((current) => ({ ...current, customerId: customer.id }));
    setErrors((current) => ({ ...current, customerId: '', customer: '' }));
  }

  function updateItem(itemId: string, patch: Partial<OrderItemFormValues>) {
    setValues((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    }));
  }

  function chooseGarmentDesignModel(item: OrderItemFormValues, garmentName: string, designModel: GarmentDesignModel) {
    const designSnapshot = buildGarmentDesignModelSnapshot({ garmentName, designModel });
    const allItemsHaveModels = values.items.every((entry) => (
      entry.id === item.id || hasDesignModelSelection(entry.designSnapshot)
    ));

    updateItem(item.id, {
      designId: '',
      designSnapshot,
      previewSummary: {},
      designReferenceUrl: '',
      previewVideoUrl: '',
      styleValues: styleValuesFromDesignSnapshot(designSnapshot),
      measurementValues: {},
    });
    if (allItemsHaveModels) {
      setStep(2);
    }
  }

  function setFabricUploadState(itemId: string, isUploading: boolean) {
    setUploadingFabricItemIds((current) => {
      const next = new Set(current);

      if (isUploading) {
        next.add(itemId);
      } else {
        next.delete(itemId);
      }

      return next;
    });
  }

  function validateCustomerDraft() {
    const nextErrors: Record<string, string> = {};

    if (!customerDraft.name.trim()) nextErrors.customerName = 'Customer name is required.';
    if (!customerDraft.phone.trim()) nextErrors.customerPhone = 'Mobile number is required.';
    if (customerDraft.email.trim() && !isValidEmail(customerDraft.email)) nextErrors.customerEmail = 'Enter a valid email address.';
    if (!selectedCustomer && duplicateQuery.data) {
      nextErrors.customerPhone = 'A customer with this mobile already exists. Select that customer first.';
    }

    return nextErrors;
  }

  function collectStepErrors(targetStep: number) {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 0) {
      Object.assign(nextErrors, validateCustomerDraft());
    }

    if (targetStep === 1) {
      values.items.forEach((item, index) => {
        if (!item.garmentTypeId) nextErrors[`items.${index}.garmentTypeId`] = 'Select a garment item.';
        if (item.garmentTypeId && !hasDesignModelSelection(item.designSnapshot)) nextErrors[`items.${index}.designModel`] = 'Choose a garment design model.';
      });
    }

    if (targetStep === 2) {
      values.items.forEach((item, index) => {
        if (!hasDesignSelections(item.designSnapshot)) nextErrors[`items.${index}.designSnapshot`] = 'Customize design details before measurement.';
      });
    }

    if (targetStep === 3) {
      Object.assign(nextErrors, validateMeasurementDetails({
        items: values.items,
        measurementFields: allMeasurementFieldsQuery.data ?? [],
        configurationLoading: allMeasurementFieldsQuery.isLoading,
      }));
      Object.assign(nextErrors, validateFabricReferenceDetails({
        items: values.items,
        uploadingFabricItemIds,
      }));
    }

    if (targetStep === 4) {
      values.items.forEach((item, index) => {
        if (Number(item.quantity) <= 0) nextErrors[`items.${index}.quantity`] = 'Quantity must be greater than zero.';
        if (Number(item.unitPrice) < 0) nextErrors[`items.${index}.unitPrice`] = 'Unit price cannot be negative.';
      });
      if (!values.orderDate) nextErrors.orderDate = 'Order date is required.';
      if (!values.deliveryDate) nextErrors.deliveryDate = 'Delivery date is required.';
      if (Number(values.discountAmount) > subtotalValue) nextErrors.discountAmount = 'Discount cannot exceed subtotal.';
      if (Number(values.advanceAmount) > totalValue) nextErrors.advanceAmount = 'Advance cannot exceed total.';
    }

    return nextErrors;
  }

  function saveBrowserDraft() {
    if (!currentShopId || !user?.id) return;
    window.localStorage.setItem(draftKey(currentShopId, user.id), JSON.stringify({ values, customerDraft, selectedCustomer }));
    setDraftStatus('saved');
    setFlowError('');
  }

  function loadBrowserDraft() {
    if (!currentShopId || !user?.id) return;
    const rawDraft = window.localStorage.getItem(draftKey(currentShopId, user.id));

    if (!rawDraft) {
      setFlowError('No browser draft found for this shop.');
      return;
    }

    try {
      const parsed = JSON.parse(rawDraft) as { values?: OrderWizardValues; customerDraft?: CustomerDraft; selectedCustomer?: Customer | CustomerListItem | null };
      if (parsed.values) setValues(parsed.values);
      if (parsed.customerDraft) setCustomerDraft(parsed.customerDraft);
      setSelectedCustomer(parsed.selectedCustomer ?? null);
      setFlowError('');
    } catch {
      window.localStorage.removeItem(draftKey(currentShopId, user.id));
      setFlowError('Saved draft could not be restored.');
    }
  }

  function clearBrowserDraft() {
    if (!currentShopId || !user?.id) return;
    window.localStorage.removeItem(draftKey(currentShopId, user.id));
    setDraftStatus('saved');
    setFlowError('');
  }

  function goToSection(index: number) {
    setStep(index);
    sectionRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function advanceFromSection(sectionIndex: number) {
    const validationStepBySection = [1, 3, 2, 0, 4] as const;
    const validationStep = validationStepBySection[sectionIndex];
    const nextErrors = validationStep === undefined ? {} : collectStepErrors(validationStep);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) goToSection(Math.min(sectionIndex + 1, steps.length - 1));
  }

  async function resolveCustomerId() {
    if (!currentShopId) throw new Error('No active shop selected.');

    const customerErrors = validateCustomerDraft();
    if (Object.keys(customerErrors).length > 0) {
      setErrors(customerErrors);
      throw new Error('Customer details need attention.');
    }

    if (selectedCustomer) {
      const updatedCustomer = await updateCustomer.mutateAsync(customerDraft);
      selectCustomer(updatedCustomer);
      return updatedCustomer.id;
    }

    if (duplicateQuery.data) {
      setErrors({ customerPhone: 'A customer with this mobile already exists. Select that customer first.' });
      throw new Error('Duplicate customer mobile number.');
    }

    const createdCustomer = await createCustomer.mutateAsync(customerDraft);
    selectCustomer(createdCustomer);
    return createdCustomer.id;
  }

  async function confirmOrder(printAfterCreate: boolean) {
    if (!currentShopId) return;

    setFlowError('');
    setShouldPrintAfterCreate(printAfterCreate);

    const validationErrorsByStep = [0, 1, 2, 3, 4].map((index) => ({ index, errors: collectStepErrors(index) }));
    const firstInvalidStep = validationErrorsByStep.find((entry) => Object.keys(entry.errors).length > 0);
    const mergedErrors = validationErrorsByStep.reduce<Record<string, string>>((acc, entry) => ({ ...acc, ...entry.errors }), {});

    if (firstInvalidStep) {
      setErrors(mergedErrors);
      const sectionByValidationStep = [3, 0, 2, 1, 4] as const;
      goToSection(sectionByValidationStep[firstInvalidStep.index]);
      setShouldPrintAfterCreate(false);
      return;
    }

    try {
      const customerId = await resolveCustomerId();
      const validationValues: OrderWizardValues = { ...values, customerId };
      const parsed = orderWizardSchema.safeParse(validationValues);

      if (!parsed.success) {
        const nextErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          nextErrors[issue.path.join('.')] = issue.message;
        }
        setErrors(nextErrors);
        setStep(parsed.error.issues.some((issue) => issue.path[0] === 'items') ? 3 : 4);
        return;
      }

      const itemsWithMeasurements: OrderItemFormValues[] = [];

      for (const item of parsed.data.items) {
        if (item.measurementMode === 'new') {
          const measurement = await createMeasurementVersion({
            shopId: currentShopId,
            customerId,
            garmentTypeId: item.garmentTypeId,
            unit: item.measurementUnit,
            values: item.measurementValues,
            notes: item.measurementNotes || null,
          });

          itemsWithMeasurements.push({ ...item, measurementSetId: measurement.id });
        } else {
          const previousMeasurement = measurements.find((measurement) => measurement.id === item.measurementSetId);

          if (previousMeasurement && previousMeasurement.unit !== item.measurementUnit) {
            const convertedValues = convertMeasurementValues(
              recordFromUnknown(previousMeasurement.values),
              previousMeasurement.unit,
              item.measurementUnit,
            );
            const convertedMeasurement = await createMeasurementVersion({
              shopId: currentShopId,
              customerId,
              garmentTypeId: item.garmentTypeId,
              unit: item.measurementUnit,
              values: convertedValues,
              notes: `Converted from ${measurementUnitName(previousMeasurement.unit)} for this order.`,
            });

            itemsWithMeasurements.push({
              ...item,
              measurementMode: 'new',
              measurementSetId: convertedMeasurement.id,
              measurementValues: convertedValues,
            });
          } else {
            itemsWithMeasurements.push(item);
          }
        }
      }

      const finalizedItems = itemsWithMeasurements.map((item) => {
        const garment = orderContext.garments.find((entry) => entry.id === item.garmentTypeId);
        const measurementValues = measurementValuesForItem(item, measurements);
        const fabricReferenceUrl = item.fabricReferenceUrl || '';
        const selectedDesignSnapshot = hasDesignSelections(item.designSnapshot) ? item.designSnapshot : {};
        const previewSummary = buildPreviewSummary({
          garmentName: garment?.name ?? 'Garment',
          design: null,
          item: { ...item, designSnapshot: selectedDesignSnapshot, fabricReferenceUrl },
          measurementValues,
        });

        return {
          ...item,
          designSnapshot: selectedDesignSnapshot,
          previewSummary,
          designReferenceUrl: item.designReferenceUrl ?? '',
          fabricReferenceUrl,
          previewVideoUrl: item.previewVideoUrl ?? '',
        };
      });

      const payload = buildCreateOrderPayload({ ...parsed.data, items: finalizedItems }, {});
      const result = await createOrder.mutateAsync({ customerId, payload });
      const smsStatus = await sendOrderSms
        .mutateAsync({ orderId: result.order.id, templateKey: 'order_confirmed' })
        .then((smsResult) => smsResult.status)
        .catch(() => 'failed' as const);
      const successParams = new URLSearchParams();

      if (printAfterCreate) successParams.set('print', 'customer-token');
      successParams.set('sms', smsStatus);
      if (user?.id) window.localStorage.removeItem(draftKey(currentShopId, user.id));
      navigate(`/orders/${result.order.id}/success?${successParams.toString()}`);
    } catch (error) {
      setFlowError(error instanceof Error ? error.message : 'Order could not be confirmed.');
    } finally {
      setShouldPrintAfterCreate(false);
    }
  }

  return (
    <div className="min-w-0 space-y-3" data-testid="compact-order-workspace" data-agreement-stage={step === 5 ? 'true' : undefined}>
      <header className="no-print sticky top-0 z-20 border border-slate-300 bg-slate-50/95 px-3 py-2 backdrop-blur" data-testid="new-order-software-toolbar">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-lg font-semibold text-slate-950">New Order</h1>
              <p className="text-xs font-semibold uppercase text-slate-500" aria-live="polite">One-page order entry · {draftStatus === 'saved' ? 'Draft saved' : draftStatus === 'saving' ? 'Saving...' : 'Unsaved changes'}</p>
            </div>
            <p className="text-sm font-semibold text-brand-800">Active: {steps[step]}</p>
            {selectedCustomer ? <p className="mt-0.5 truncate text-xs text-slate-600">Selected: {selectedCustomerText}</p> : null}
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedCustomer(null);
              setValues((current) => ({ ...current, customerId: '' }));
            }}
            className="inline-flex min-h-9 items-center justify-center rounded-sm border border-brand-700 bg-white px-3 text-sm font-semibold text-brand-800 hover:bg-brand-50"
          >
            New customer
          </button>
        </div>
      </header>

      <nav className="no-print flex gap-1 overflow-x-auto border border-slate-300 bg-white p-1" aria-label="Order sections">
        {steps.map((label, index) => <button key={label} type="button" onClick={() => goToSection(index)} className={cn('shrink-0 border px-2.5 py-1.5 text-xs font-semibold', step === index ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-200 bg-slate-50 text-slate-700')}>{index + 1}. {label}</button>)}
      </nav>

      <main
        className="space-y-3"
        data-testid="one-page-order-entry"
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.target instanceof HTMLTextAreaElement || !(event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement)) return;
          event.preventDefault();
          const section = event.target.closest<HTMLElement>('[data-order-section-index]');
          const sectionIndex = Number(section?.dataset.orderSectionIndex);
          if (Number.isInteger(sectionIndex)) advanceFromSection(sectionIndex);
        }}
      >
        <OrderSection number={1} title="Garment Selection" active={step === 0} sectionRef={(node) => { sectionRefs.current[0] = node; }}>
          <div className="space-y-4">
            <GarmentDesignStep
              items={values.items}
              garments={contextQuery.data.garments}
              defaultUnit={defaultUnit}
              onAddItem={() => setValues((current) => ({ ...current, items: [...current.items, newOrderItem(defaultUnit)] }))}
              onRemoveItem={(itemId) => setValues((current) => ({ ...current, items: current.items.filter((item) => item.id !== itemId) }))}
              onUpdateItem={updateItem}
              errors={errors}
            />
            <GarmentDesignModelStep
              items={values.items}
              garments={contextQuery.data.garments}
              errors={errors}
              onChooseModel={chooseGarmentDesignModel}
            />
            <SectionNext label="Next: Measurement" onClick={() => advanceFromSection(0)} />
          </div>
        </OrderSection>

        <OrderSection number={2} title="Measurement" active={step === 1} sectionRef={(node) => { sectionRefs.current[1] = node; }}>
          <MeasurementFabricStep
            customerId={values.customerId}
            items={values.items}
            garments={contextQuery.data.garments}
            measurements={measurements}
            defaultUnit={defaultUnit}
            onUpdateItem={updateItem}
            onFabricUploadStateChange={setFabricUploadState}
            errors={errors}
          />
          <SectionNext label="Next: Notes & Design" onClick={() => advanceFromSection(1)} />
        </OrderSection>

        <OrderSection number={3} title="Important Notes + Customize Design Details" active={step === 2} sectionRef={(node) => { sectionRefs.current[2] = node; }}>
          <div className="grid gap-3 lg:grid-cols-2" data-testid="notes-design-columns">
            <div className="software-panel p-3">
              <h3 className="software-panel-title -mx-3 -mt-3 mb-3">Important Notes</h3>
              {values.items.map((item, index) => <TextAreaField key={item.id} label={`Item ${index + 1} important notes`} placeholder="Write special instruction, fitting note, fabric note, customer request, worker instruction" value={item.specialInstructions ?? ''} onChange={(event) => updateItem(item.id, { specialInstructions: event.target.value })} />)}
            </div>
            <DesignSelectionStep
            items={values.items}
            garments={contextQuery.data.garments}
            errors={errors}
            onUpdateItem={updateItem}
            onContinueToMeasurement={() => goToSection(3)}
            />
          </div>
          <SectionNext label="Next: Contact Details" onClick={() => advanceFromSection(2)} />
        </OrderSection>

        <OrderSection number={4} title="Contact Details" active={step === 3} sectionRef={(node) => { sectionRefs.current[3] = node; }}>
          <CustomerStep
            search={search} setSearch={setSearch} selectedCustomer={selectedCustomer}
            searchResults={customerSearchQuery.data?.customers ?? []} isSearching={customerSearchQuery.isFetching}
            customerDraft={customerDraft} setCustomerDraft={setCustomerDraft} duplicateCustomer={duplicateQuery.data}
            errors={errors} onSelectCustomer={selectCustomer}
            onClearSelected={() => { setSelectedCustomer(null); setValues((current) => ({ ...current, customerId: '' })); }}
          />
          <p className="mt-2 text-sm font-semibold text-brand-800">Customer ID: {customerDraft.phone || '01XXXXXXXXX'}</p>
          <SectionNext label="Next: Payment & Delivery" onClick={() => advanceFromSection(3)} />
        </OrderSection>

        <OrderSection number={5} title="Payment + Delivery" active={step === 4} sectionRef={(node) => { sectionRefs.current[4] = node; }}>
          <PaymentDeliveryStep
            values={values}
            garments={contextQuery.data.garments}
            members={contextQuery.data.members}
            canAssign={canAssign}
            setValues={setValues}
            onUpdateItem={updateItem}
            errors={errors}
          />
          <SectionNext label="Next: Preview" onClick={() => advanceFromSection(4)} />
        </OrderSection>

        <OrderSection number={6} title="Preview" active={step === 5} sectionRef={(node) => { sectionRefs.current[5] = node; }}>
          <FinalPreviewStep
            values={values}
            customerDraft={customerDraft}
            selectedCustomer={selectedCustomer}
            garments={contextQuery.data.garments}
            measurements={measurements}
            subtotalValue={subtotalValue}
            totalValue={totalValue}
            dueValue={dueValue}
          />
          <SectionNext label="Next: Confirm Order" onClick={() => advanceFromSection(5)} />
        </OrderSection>

        <OrderSection number={7} title="Confirm Order" active={step === 6} sectionRef={(node) => { sectionRefs.current[6] = node; }}>
          <p className="text-sm text-slate-600">Confirm after reviewing every section. Your customer, order, immutable measurement/design snapshots, payment, and initial production status will be created securely.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={createOrder.isPending || createCustomer.isPending || updateCustomer.isPending} onClick={() => void confirmOrder(false)} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm bg-brand-600 px-4 text-sm font-semibold text-white disabled:opacity-50"><CheckCircle2 className="h-4 w-4" />Confirm Order</button>
            <button type="button" disabled={createOrder.isPending || createCustomer.isPending || updateCustomer.isPending} onClick={() => void confirmOrder(true)} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm border border-brand-600 bg-white px-4 text-sm font-semibold text-brand-700 disabled:opacity-50"><ReceiptText className="h-4 w-4" />{shouldPrintAfterCreate ? 'Preparing Token' : 'Confirm and Print Token'}</button>
          </div>
        </OrderSection>
      </main>

      {flowError || createOrder.error || createCustomer.error || updateCustomer.error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
          {flowError || createOrder.error?.message || createCustomer.error?.message || updateCustomer.error?.message}
        </p>
      ) : null}

      <div className="no-print flex flex-col gap-2 border border-slate-300 bg-slate-50 p-2.5 sm:flex-row sm:items-center sm:justify-between" data-testid="order-action-bar">
        <p className="text-xs font-semibold text-slate-600">All sections remain editable on this page.</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={saveBrowserDraft}
            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm border border-brand-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-brand-50"
          >
            <Save aria-hidden="true" className="h-4 w-4" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={loadBrowserDraft}
            className="inline-flex min-h-9 items-center justify-center rounded-sm border border-brand-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-brand-50"
          >
            Load Draft
          </button>
          <button type="button" onClick={clearBrowserDraft} className="inline-flex min-h-9 items-center justify-center rounded-sm border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50">Clear Draft</button>
        </div>
      </div>
    </div>
  );
}

function OrderSection({ number, title, active, sectionRef, children }: { number: number; title: string; active: boolean; sectionRef: (node: HTMLElement | null) => void; children: ReactNode }) {
  return (
    <section ref={sectionRef} id={`order-section-${number}`} data-order-section-index={number - 1} tabIndex={-1} className={cn('scroll-mt-24 border bg-white', active ? 'border-brand-600 shadow-sm' : 'border-slate-300')} data-testid={`order-section-${number}`}>
      <div className="flex items-center justify-between border-b border-slate-300 bg-slate-100 px-3 py-2">
        <h2 className="text-sm font-semibold text-slate-900"><span className="mr-2 inline-flex h-6 min-w-6 items-center justify-center bg-brand-800 px-1 text-xs text-white">{number}</span>{title}</h2>
        <span className="text-xs font-semibold text-slate-500">{active ? 'Current section' : 'Editable'}</span>
      </div>
      <div className="p-3">{children}</div>
    </section>
  );
}

function SectionNext({ label, onClick }: { label: string; onClick: () => void }) {
  return <div className="mt-3 flex justify-end"><button type="button" onClick={onClick} className="inline-flex min-h-9 items-center gap-1.5 rounded-sm bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800">{label}<ArrowRight aria-hidden="true" className="h-4 w-4" /></button></div>;
}

export function CustomerStep({
  search,
  setSearch,
  selectedCustomer,
  searchResults,
  isSearching,
  customerDraft,
  setCustomerDraft,
  duplicateCustomer,
  errors,
  onSelectCustomer,
  onClearSelected,
}: {
  search: string;
  setSearch: (value: string) => void;
  selectedCustomer: Customer | CustomerListItem | null;
  searchResults: CustomerListItem[];
  isSearching: boolean;
  customerDraft: CustomerDraft;
  setCustomerDraft: Dispatch<SetStateAction<CustomerDraft>>;
  duplicateCustomer: Customer | null | undefined;
  errors: Record<string, string>;
  onSelectCustomer: (customer: Customer | CustomerListItem) => void;
  onClearSelected: () => void;
}) {
  return (
    <div className="space-y-3">
      <section className="software-panel" aria-labelledby="find-existing-customer">
        <h2 id="find-existing-customer" className="software-panel-title">Find Existing Customer</h2>
        <div className="p-3">
      <label className="relative block max-w-xl">
        <span className="sr-only">Search customers</span>
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search existing customer by mobile, name, or customer code"
          className="min-h-12 w-full rounded-lg border border-brand-200 bg-white pl-10 pr-3 text-base outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
        />
      </label>
      {isSearching ? <p className="text-sm text-slate-500">Searching customers...</p> : null}

      {searchResults.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {searchResults.map((customer) => (
            <button key={customer.id} type="button" onClick={() => onSelectCustomer(customer)} className="rounded-lg border border-slate-200 p-3 text-left hover:bg-slate-50">
              <p className="font-semibold text-slate-950">{customer.name}</p>
              <p className="mt-1 text-sm text-slate-500">
                {customer.customer_code} {customer.phone ? `- ${customer.phone}` : ''}
              </p>
              <p className="mt-1 text-xs text-slate-500">Due {formatCurrency(customer.outstandingAmount)}</p>
            </button>
          ))}
        </div>
      ) : null}

      {selectedCustomer ? (
        <div className="flex flex-col gap-3 rounded-lg border border-accent-100 bg-accent-50 p-4 text-sm text-brand-900 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Selected existing customer: <strong>{selectedCustomer.name}</strong> ({selectedCustomer.customer_code})
          </span>
          <button type="button" onClick={onClearSelected} className="rounded-lg border border-accent-500 bg-white px-3 py-2 font-semibold text-brand-900">
            Enter as new
          </button>
        </div>
      ) : null}
        </div>
      </section>

      <section className="software-panel" aria-labelledby="customer-details-panel">
        <h2 id="customer-details-panel" className="software-panel-title">Customer Details</h2>
        <div className="software-form-grid p-3">
          <TextField label="Name *" placeholder="Customer full name" value={customerDraft.name} error={errors.customerName} onChange={(event) => setCustomerDraft((current) => ({ ...current, name: event.target.value }))} />
          <TextField label="Mobile *" inputMode="tel" placeholder="01XXXXXXXXX" value={customerDraft.phone} error={errors.customerPhone} onChange={(event) => setCustomerDraft((current) => ({ ...current, phone: event.target.value }))} />
          <TextField label="Alternative Mobile" inputMode="tel" placeholder="01XXXXXXXXX" value={customerDraft.alternativePhone} onChange={(event) => setCustomerDraft((current) => ({ ...current, alternativePhone: event.target.value }))} />
          <TextField label="Email" type="email" inputMode="email" placeholder="customer@example.com" value={customerDraft.email} error={errors.customerEmail} onChange={(event) => setCustomerDraft((current) => ({ ...current, email: event.target.value }))} />
          <TextField label="Address" placeholder="House, road, area" value={customerDraft.address} onChange={(event) => setCustomerDraft((current) => ({ ...current, address: event.target.value }))} className="md:col-span-2 xl:col-span-3" />
        </div>
      </section>

      {duplicateCustomer && !selectedCustomer ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Possible duplicate: {duplicateCustomer.name}. Select the existing customer before continuing.
        </p>
      ) : null}
    </div>
  );
}

export function GarmentDesignStep({
  items,
  garments,
  defaultUnit,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
  errors,
}: {
  items: OrderItemFormValues[];
  garments: GarmentType[];
  defaultUnit: MeasurementUnit;
  onAddItem: () => void;
  onRemoveItem: (itemId: string) => void;
  onUpdateItem: (itemId: string, patch: Partial<OrderItemFormValues>) => void;
  errors: Record<string, string>;
}) {
  function resetForGarment(itemId: string, garmentTypeId: string) {
    onUpdateItem(itemId, {
      garmentTypeId,
      measurementSetId: '',
      measurementValues: {},
      styleValues: {},
      measurementUnit: defaultUnit,
      designId: '',
      designSnapshot: {},
      previewSummary: {},
      designReferenceUrl: '',
      previewVideoUrl: '',
      fabricReferenceMode: 'skip',
      fabricReferenceUrl: '',
    });
  }

  return (
    <div className="space-y-4">
      {items.map((item, index) => {
        return (
          <section key={item.id} className="software-panel p-3" data-testid="garment-design-item">
            <h2 className="software-panel-title -mx-3 -mt-3 mb-3">Item Details - Garment Item {index + 1}</h2>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="mt-3 max-w-md">
                  <SelectBox
                    label="Select Garment Item *"
                    value={item.garmentTypeId}
                    error={errors[`items.${index}.garmentTypeId`]}
                    onChange={(value) => resetForGarment(item.id, value)}
                    options={garments.map((entry) => ({ value: entry.id, label: entry.name }))}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">

                {items.length > 1 ? (
                  <button type="button" onClick={() => onRemoveItem(item.id)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-3 text-sm font-semibold text-red-700 hover:bg-red-50">
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                    Remove
                  </button>
                ) : null}
              </div>
            </div>
          </section>
        );
      })}

      <button type="button" onClick={onAddItem} className="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">
        <Plus aria-hidden="true" className="h-4 w-4" />
        Add Garment
      </button>
    </div>
  );
}

export function GarmentDesignModelStep({
  items,
  garments,
  errors,
  onChooseModel,
}: {
  items: OrderItemFormValues[];
  garments: GarmentType[];
  errors: Record<string, string>;
  onChooseModel: (item: OrderItemFormValues, garmentName: string, designModel: GarmentDesignModel) => void;
}) {
  return (
    <div className="space-y-6">
      {items.map((item, index) => {
        const garment = garments.find((entry) => entry.id === item.garmentTypeId);
        const selectedModel = designModelFromSnapshot(item.designSnapshot);
        const models = getGarmentDesignModels(garmentDesignFamilyFromName(garment?.name ?? ''));
        const itemError = errors[`items.${index}.designModel`];

        return (
          <section key={item.id} className="software-panel p-3" data-testid="garment-design-model-item">
            <h2 className="software-panel-title -mx-3 -mt-3 mb-3">Choose Design Model - Garment Item {index + 1}</h2>
            <div className="mb-4">
              <h3 className="text-base font-semibold text-[var(--section-heading)]">{garment?.name ?? 'Garment'} Models</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Start with a complete garment design. Its style defaults will open in the next step for customization.
              </p>
              {selectedModel ? (
                <p className="mt-2 inline-flex rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-800">
                  Selected: {selectedModel.modelName}
                </p>
              ) : null}
            </div>

            {itemError ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{itemError}</p> : null}

            <GarmentDesignModelSelector
              garmentName={garment?.name ?? 'Garment'}
              models={models}
              selectedModelKey={selectedModel?.modelKey}
              onChoose={(model) => {
                if (garment) onChooseModel(item, garment.name, model);
              }}
            />
          </section>
        );
      })}
    </div>
  );
}

export function DesignSelectionStep({
  items,
  garments,
  errors,
  onUpdateItem,
  onContinueToMeasurement,
}: {
  items: OrderItemFormValues[];
  garments: GarmentType[];
  errors: Record<string, string>;
  onUpdateItem: (itemId: string, patch: Partial<OrderItemFormValues>) => void;
  onContinueToMeasurement?: () => void;
}) {
  const [modalItemId, setModalItemId] = useState<string | null>(null);
  const modalItem = items.find((item) => item.id === modalItemId) ?? null;
  const modalItemIndex = modalItem ? items.findIndex((item) => item.id === modalItem.id) : -1;
  const modalGarment = modalItem ? garments.find((entry) => entry.id === modalItem.garmentTypeId) : undefined;

  function saveBuiltInDesignDetails(item: OrderItemFormValues, snapshot: SelectedDesignDetailsSnapshot) {
    onUpdateItem(item.id, {
      designId: '',
      designSnapshot: snapshot,
      previewSummary: {},
      designReferenceUrl: '',
      previewVideoUrl: '',
      styleValues: styleValuesFromDesignSnapshot(snapshot),
    });
  }

  return (
    <div className="space-y-5">
      {items.map((item, index) => {
        const garment = garments.find((entry) => entry.id === item.garmentTypeId);
        const designEntries = designSelectionEntriesFromSnapshot(item.designSnapshot);
        const designSummary = designSummaryFromSnapshot(item.designSnapshot);
        const itemError = errors[`items.${index}.designSnapshot`];

        return (
          <section key={item.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Item {index + 1}</p>
                <h2 className="mt-1 text-lg font-semibold text-slate-950">{garment?.name ?? 'Select a garment first'}</h2>
                <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
                  {designEntries.length > 0 ? designSummary : 'Customize the design model defaults category by category.'}
                </p>
              </div>
              <button
                type="button"
                disabled={!item.garmentTypeId}
                onClick={() => setModalItemId(item.id)}
                className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Sparkles aria-hidden="true" className="h-4 w-4" />
                Customize Design Details
              </button>
            </div>

            {itemError ? <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{itemError}</p> : null}

            <div className="mt-4">
              <SelectedDesignDetailsSummary designSnapshot={recordFromUnknown(item.designSnapshot)} />
            </div>
          </section>
        );
      })}

      {modalItem && modalGarment ? (
        <DesignSelectionModal
          key={modalItem.id}
          garmentName={modalGarment.name}
          itemNumber={modalItemIndex + 1}
          initialSnapshot={recordFromUnknown(modalItem.designSnapshot)}
          onClose={() => setModalItemId(null)}
          onSave={(snapshot) => saveBuiltInDesignDetails(modalItem, snapshot)}
          onContinueToMeasurement={onContinueToMeasurement}
        />
      ) : null}
    </div>
  );
}

function ThumbnailImage({ src, className, emptyText = 'Image unavailable' }: { src?: string | null; className: string; emptyText?: string }) {
  const [isBroken, setIsBroken] = useState(false);

  if (src && !isBroken) {
    return <img src={src} alt="" className={cn(className, 'object-cover')} loading="lazy" onError={() => setIsBroken(true)} />;
  }

  return (
    <div aria-label={isBroken ? 'Image unavailable' : emptyText} className={cn(className, 'flex items-center justify-center bg-slate-100 p-4')}>
      <div className="flex flex-col items-center gap-2 text-center text-sm font-semibold text-slate-500">
        <span>{isBroken ? 'Image unavailable' : emptyText}</span>
        <div className="relative h-20 w-16">
          <div className="absolute left-1/2 top-2 h-16 w-11 -translate-x-1/2 rounded-t-2xl rounded-b-lg border border-brand-700/20 bg-white shadow-panel" />
          <div className="absolute left-0 top-6 h-10 w-4 -rotate-12 rounded-lg border border-brand-700/20 bg-white" />
          <div className="absolute right-0 top-6 h-10 w-4 rotate-12 rounded-lg border border-brand-700/20 bg-white" />
          <div className="absolute left-1/2 top-4 h-3 w-7 -translate-x-1/2 rounded-b-full border border-brand-700/20 bg-brand-50" />
        </div>
      </div>
    </div>
  );
}
export function StyleOptionsStep({
  items,
  garments,
  onUpdateItem,
  errors,
}: {
  items: OrderItemFormValues[];
  garments: GarmentType[];
  onUpdateItem: (itemId: string, patch: Partial<OrderItemFormValues>) => void;
  errors: Record<string, string>;
}) {
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const safeIndex = Math.min(activeItemIndex, Math.max(items.length - 1, 0));
  const item = items[safeIndex];

  if (!item) {
    return <EmptyState icon={ShieldAlert} title="No garment item" message="Add a garment item before choosing style options." />;
  }

  return (
    <div className="space-y-5">
      <StepItemPager currentIndex={safeIndex} itemCount={items.length} onIndexChange={setActiveItemIndex} />
      <StyleOptionsItemEditor
        item={item}
        index={safeIndex}
        garment={garments.find((entry) => entry.id === item.garmentTypeId)}
        onUpdate={(patch) => onUpdateItem(item.id, patch)}
        errors={errors}
      />
    </div>
  );
}

function StyleOptionsItemEditor({
  item,
  index,
  garment,
  onUpdate,
  errors,
}: {
  item: OrderItemFormValues;
  index: number;
  garment: GarmentType | undefined;
  onUpdate: (patch: Partial<OrderItemFormValues>) => void;
  errors: Record<string, string>;
}) {
  const { currentShopId } = useShop();
  const styleFieldsQuery = useStyleFields(currentShopId, item.garmentTypeId || undefined, false);
  const itemErrorPrefix = `items.${index}`;
  const styleFields = styleFieldsQuery.data ?? [];

  return (
    <section className="space-y-4 rounded-lg border border-brand-200 bg-white p-4 shadow-panel">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Item {index + 1}</p>
          <h2 className="text-lg font-semibold text-slate-950">{garment?.name ?? 'Garment'} style options</h2>
        </div>
        <span className="inline-flex min-h-8 items-center rounded-full bg-brand-50 px-3 text-xs font-semibold text-brand-700">
          Style before measurement
        </span>
      </div>

      <SelectedDesignDetailsSummary designSnapshot={recordFromUnknown(item.designSnapshot)} />

      <section className="rounded-lg border border-brand-200 bg-brand-50 p-4">
        <h3 className="text-sm font-semibold text-slate-950">Style Options</h3>
        <p className="mt-1 text-sm text-slate-600">Choose the visible garment details such as sleeve, collar, cuff, pocket, fit, and finishing style.</p>
        {styleFieldsQuery.isLoading ? <p className="mt-3 text-sm text-slate-500">Loading style options...</p> : null}
        {!styleFieldsQuery.isLoading && styleFields.length === 0 ? <p className="mt-3 text-sm text-slate-500">No style options configured for this garment.</p> : null}
        {errors[`${itemErrorPrefix}.configuration`] ? <p className="mt-3 text-sm font-medium text-red-600">{errors[`${itemErrorPrefix}.configuration`]}</p> : null}
        {styleFields.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {styleFields.map((field) => (
              <DynamicField
                key={field.id}
                id={`${item.id}-${field.field_key}`}
                label={field.label}
                labelBn={field.label_bn}
                type={field.field_type}
                value={item.styleValues[field.field_key] as string | number | boolean | string[] | null | undefined}
                required={field.is_required}
                options={optionObjects(field.options)}
                placeholder={stylePlaceholder(field.label)}
                error={errors[`${itemErrorPrefix}.styleValues.${field.field_key}`]}
                onChange={(value) => onUpdate({ styleValues: { ...item.styleValues, [field.field_key]: value } })}
              />
            ))}
          </div>
        ) : null}
      </section>

      <section className="rounded-lg border border-brand-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-950">Selected Style Summary</h3>
        {filledEntryCount(item.styleValues) > 0 ? <Snapshot title="Style choices" values={item.styleValues} /> : <p className="mt-2 text-sm text-slate-500">No style options selected yet.</p>}
      </section>
    </section>
  );
}

export function MeasurementStep({
  customerId,
  items,
  garments,
  measurements,
  defaultUnit,
  onUpdateItem,
  errors,
}: {
  customerId: string;
  items: OrderItemFormValues[];
  garments: GarmentType[];
  measurements: MeasurementSet[];
  defaultUnit: MeasurementUnit;
  onUpdateItem: (itemId: string, patch: Partial<OrderItemFormValues>) => void;
  errors: Record<string, string>;
}) {
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const safeIndex = Math.min(activeItemIndex, Math.max(items.length - 1, 0));
  const item = items[safeIndex];

  if (!item) {
    return <EmptyState icon={ShieldAlert} title="No garment item" message="Add a garment item before entering measurements." />;
  }

  return (
    <div className="space-y-5">
      <StepItemPager currentIndex={safeIndex} itemCount={items.length} onIndexChange={setActiveItemIndex} />
      <MeasurementItemEditor
        item={item}
        index={safeIndex}
        customerId={customerId}
        garment={garments.find((entry) => entry.id === item.garmentTypeId)}
        measurements={measurements}
        defaultUnit={defaultUnit}
        onUpdate={(patch) => onUpdateItem(item.id, patch)}
        errors={errors}
      />
    </div>
  );
}

function MeasurementItemEditor({
  item,
  index,
  customerId,
  garment,
  measurements,
  defaultUnit,
  onUpdate,
  errors,
}: {
  item: OrderItemFormValues;
  index: number;
  customerId: string;
  garment: GarmentType | undefined;
  measurements: MeasurementSet[];
  defaultUnit: MeasurementUnit;
  onUpdate: (patch: Partial<OrderItemFormValues>) => void;
  errors: Record<string, string>;
}) {
  const { currentShopId } = useShop();
  const measurementFieldsQuery = useMeasurementFields(currentShopId, item.garmentTypeId || undefined, false);
  const garmentMeasurements = measurements.filter((measurement) => measurement.garment_type_id === item.garmentTypeId);
  const selectedMeasurement = garmentMeasurements.find((measurement) => measurement.id === item.measurementSetId);
  const itemErrorPrefix = `items.${index}`;
  const measurementFields = measurementFieldsForGarment(garment?.name, item.garmentTypeId, item.measurementUnit, measurementFieldsQuery.data ?? []);
  const [unitNotice, setUnitNotice] = useState('');

  function updateMeasurementUnit(nextUnit: MeasurementUnit) {
    if (nextUnit === item.measurementUnit) return;

    const hasEnteredValues = filledEntryCount(item.measurementValues) > 0;
    const nextValues = item.measurementMode === 'new'
      ? convertMeasurementValues(item.measurementValues, item.measurementUnit, nextUnit)
      : item.measurementValues;

    onUpdate({ measurementUnit: nextUnit, measurementValues: nextValues });
    setUnitNotice(
      hasEnteredValues
        ? 'Measurement unit changed. Existing values converted to ' + measurementUnitName(nextUnit) + '.'
        : 'Measurement unit changed to ' + measurementUnitName(nextUnit) + '.',
    );
  }

  return (
    <section className="space-y-4 rounded-lg border border-brand-200 bg-white p-4 shadow-panel">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Item {index + 1}</p>
          <h2 className="text-lg font-semibold text-slate-950">{garment?.name ?? 'Garment'} measurements</h2>
        </div>
        <span className="inline-flex min-h-8 items-center rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          {item.measurementMode === 'new' ? 'New measurement' : 'Previous measurement'}
        </span>
      </div>

      <SelectedDesignDetailsSummary designSnapshot={recordFromUnknown(item.designSnapshot)} />

      <section className="rounded-md border border-slate-300 bg-slate-50 p-3">
        <div className="max-w-sm">
          <SelectBox
            label="Measurement unit"
            value={item.measurementUnit}
            onChange={(value) => updateMeasurementUnit(value as MeasurementUnit)}
            options={[
              { value: 'inch', label: 'Inches' },
              { value: 'cm', label: 'Centimeters' },
            ]}
          />
        </div>
        {unitNotice ? <p className="mt-2 text-xs font-semibold text-brand-800" role="status">{unitNotice}</p> : null}
        {selectedMeasurement && selectedMeasurement.unit !== item.measurementUnit ? (
          <p className="mt-2 text-xs font-semibold text-brand-800" role="status">
            Previous measurement converted from {measurementUnitName(selectedMeasurement.unit)} to {measurementUnitName(item.measurementUnit)}.
          </p>
        ) : null}
      </section>

      <section className="rounded-lg border border-brand-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-950">Measurement Source</h3>
        <p className="mt-1 text-sm text-slate-600">
          {garmentMeasurements.length > 0 ? `${garmentMeasurements.length} saved measurement version(s) found for this customer and garment.` : 'No previous measurements found for this garment.'}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onUpdate({ measurementMode: 'new', measurementSetId: '', measurementUnit: item.measurementUnit || defaultUnit })}
            className={cn('rounded-lg border px-3 py-3 text-sm font-semibold', item.measurementMode === 'new' ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50')}
          >
            Enter new measurement
          </button>
          <button
            type="button"
            disabled={garmentMeasurements.length === 0}
            onClick={() => onUpdate({ measurementMode: 'previous', measurementSetId: garmentMeasurements[0]?.id ?? '' })}
            className={cn('rounded-lg border px-3 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50', item.measurementMode === 'previous' ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50')}
          >
            Use previous measurement
          </button>
        </div>

        {errors[`${itemErrorPrefix}.configuration`] ? <p className="mt-3 text-sm font-medium text-red-600">{errors[`${itemErrorPrefix}.configuration`]}</p> : null}

        {item.measurementMode === 'previous' ? (
          <div className="mt-4">
            <SelectBox
              label="Measurement version *"
              value={item.measurementSetId ?? ''}
              error={errors[`${itemErrorPrefix}.measurementSetId`]}
              onChange={(value) => onUpdate({ measurementSetId: value })}
              options={garmentMeasurements.map((measurement) => ({ value: measurement.id, label: `Version ${measurement.version_number}${measurement.is_current ? ' (current)' : ''}` }))}
            />
            {selectedMeasurement ? (
              <Snapshot
                title="Selected measurements"
                values={measurementValuesForItem(item, measurements)}
                measurementUnit={item.measurementUnit}
              />
            ) : null}
            {item.garmentTypeId && customerId ? (
              <Link to={`/customers/${customerId}/measurements/new?garmentTypeId=${item.garmentTypeId}`} className="mt-3 inline-block text-sm font-semibold text-brand-700 underline">
                Create a new measurement separately
              </Link>
            ) : null}
          </div>
        ) : (
          <NewMeasurementEditor
            item={item}
            garmentName={garment?.name ?? 'Garment'}
            designSnapshot={recordFromUnknown(item.designSnapshot)}
            fields={measurementFields}
            isLoading={measurementFieldsQuery.isLoading}
            error={errors[`${itemErrorPrefix}.measurementValues`]}
            fieldErrors={Object.fromEntries(measurementFields.map((field) => [field.field_key, errors[`${itemErrorPrefix}.measurementValues.${field.field_key}`] ?? '']))}
            onUpdate={onUpdate}
          />
        )}
      </section>

    </section>
  );
}

function MeasurementFabricStep({
  customerId,
  items,
  garments,
  measurements,
  defaultUnit,
  onUpdateItem,
  onFabricUploadStateChange,
  errors,
}: {
  customerId: string;
  items: OrderItemFormValues[];
  garments: GarmentType[];
  measurements: MeasurementSet[];
  defaultUnit: MeasurementUnit;
  onUpdateItem: (itemId: string, patch: Partial<OrderItemFormValues>) => void;
  onFabricUploadStateChange: (itemId: string, isUploading: boolean) => void;
  errors: Record<string, string>;
}) {
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const safeIndex = Math.min(activeItemIndex, Math.max(items.length - 1, 0));
  const item = items[safeIndex];

  if (!item) {
    return <EmptyState icon={ShieldAlert} title="No garment item" message="Add a garment item before entering measurements." />;
  }

  const garment = garments.find((entry) => entry.id === item.garmentTypeId);

  return (
    <div className="space-y-4">
      <StepItemPager currentIndex={safeIndex} itemCount={items.length} onIndexChange={setActiveItemIndex} />
      <MeasurementItemEditor
        item={item}
        index={safeIndex}
        customerId={customerId}
        garment={garment}
        measurements={measurements}
        defaultUnit={defaultUnit}
        onUpdate={(patch) => onUpdateItem(item.id, patch)}
        errors={errors}
      />
      <FabricReferenceItemEditor
        item={item}
        index={safeIndex}
        garment={garment}
        measurements={measurements}
        onUpdate={(patch) => onUpdateItem(item.id, patch)}
        onFabricUploadStateChange={(isUploading) => onFabricUploadStateChange(item.id, isUploading)}
        errors={errors}
      />
    </div>
  );
}

export function FabricReferenceStep({
  items,
  garments,
  measurements,
  onUpdateItem,
  onFabricUploadStateChange,
  errors,
}: {
  items: OrderItemFormValues[];
  garments: GarmentType[];
  measurements: MeasurementSet[];
  onUpdateItem: (itemId: string, patch: Partial<OrderItemFormValues>) => void;
  onFabricUploadStateChange: (itemId: string, isUploading: boolean) => void;
  errors: Record<string, string>;
}) {
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const safeIndex = Math.min(activeItemIndex, Math.max(items.length - 1, 0));
  const item = items[safeIndex];

  if (!item) {
    return <EmptyState icon={ShieldAlert} title="No garment item" message="Add a garment item before adding fabric references." />;
  }

  return (
    <div className="space-y-5">
      <StepItemPager currentIndex={safeIndex} itemCount={items.length} onIndexChange={setActiveItemIndex} />
      <FabricReferenceItemEditor
        item={item}
        index={safeIndex}
        garment={garments.find((entry) => entry.id === item.garmentTypeId)}
        measurements={measurements}
        onUpdate={(patch) => onUpdateItem(item.id, patch)}
        onFabricUploadStateChange={(isUploading) => onFabricUploadStateChange(item.id, isUploading)}
        errors={errors}
      />
    </div>
  );
}

function FabricReferenceItemEditor({
  item,
  index,
  garment,
  measurements,
  onUpdate,
  onFabricUploadStateChange,
  errors,
}: {
  item: OrderItemFormValues;
  index: number;
  garment: GarmentType | undefined;
  measurements: MeasurementSet[];
  onUpdate: (patch: Partial<OrderItemFormValues>) => void;
  onFabricUploadStateChange: (isUploading: boolean) => void;
  errors: Record<string, string>;
}) {
  const itemErrorPrefix = `items.${index}`;

  return (
    <section className="space-y-4 rounded-lg border border-brand-200 bg-white p-4 shadow-panel">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Item {index + 1}</p>
          <h2 className="text-lg font-semibold text-slate-950">{garment?.name ?? 'Garment'} fabric reference</h2>
        </div>
        <span className="inline-flex min-h-8 items-center rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          {item.fabricReferenceUrl ? 'Fabric added' : 'Fabric skipped'}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-brand-200 bg-brand-50 p-4">
          <h3 className="text-sm font-semibold text-slate-950">Style and Measurement Status</h3>
          <div className="mt-3 grid gap-3 text-sm">
            <SummaryLine label="Style options" value={`${filledEntryCount(item.styleValues)} selected`} />
            <SummaryLine label="Measurements" value={`${filledEntryCount(measurementValuesForItem(item, measurements))} entered`} />
            <SummaryLine label="Measurement source" value={item.measurementMode === 'new' ? 'New measurement' : 'Previous measurement'} />
          </div>
        </section>
        <ItemPreviewSummary item={item} garment={garment} measurements={measurements} />
      </div>

      <FabricReferenceSection
        item={item}
        error={errors[`${itemErrorPrefix}.fabricReferenceUrl`]}
        onUpdate={onUpdate}
        onUploadStateChange={onFabricUploadStateChange}
      />
    </section>
  );
}

function StepItemPager({
  currentIndex,
  itemCount,
  onIndexChange,
}: {
  currentIndex: number;
  itemCount: number;
  onIndexChange: (index: number) => void;
}) {
  if (itemCount <= 1) return null;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-brand-200 bg-brand-50 p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-semibold text-brand-900">Garment item {currentIndex + 1} of {itemCount}</p>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: itemCount }, (_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => onIndexChange(index)}
            className={cn(
              'min-h-9 rounded-lg border px-3 text-sm font-semibold',
              currentIndex === index ? 'border-brand-700 bg-brand-900 text-white' : 'border-brand-200 bg-white text-slate-700 hover:bg-brand-50',
            )}
          >
            Item {index + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

function filledEntryCount(values: Record<string, unknown>): number {
  return Object.values(values).filter((value) => value !== '' && value !== null && value !== undefined && (!Array.isArray(value) || value.length > 0)).length;
}

function stylePlaceholder(label: string): string {
  return `Select ${label.toLowerCase()}`;
}

function measurementPlaceholder(label: string, unit: MeasurementUnit): string {
  const unitLabel = unit === 'cm' ? 'cm' : 'inches';
  return `Enter ${label.toLowerCase()} in ${unitLabel}`;
}

type MeasurementFieldTemplate = {
  fieldKey: string;
  label: string;
};

function measurementFieldsForGarment(
  garmentName: string | undefined,
  garmentTypeId: string,
  unit: MeasurementUnit,
  configuredFields: MeasurementField[],
): MeasurementField[] {
  const templates = fallbackMeasurementTemplates(garmentName);
  const configuredKeys = new Set(
    configuredFields.flatMap((field) => [normalizedMeasurementToken(field.field_key), normalizedMeasurementToken(field.label)]),
  );
  const fallbackFields = templates
    .filter((template) => !configuredKeys.has(normalizedMeasurementToken(template.fieldKey)) && !configuredKeys.has(normalizedMeasurementToken(template.label)))
    .map((template, index): MeasurementField => ({
      id: `builtin-${garmentTypeId || 'garment'}-${template.fieldKey}`,
      shop_id: 'builtin',
      garment_type_id: garmentTypeId,
      label: template.label,
      label_bn: null,
      field_key: template.fieldKey,
      field_type: 'number',
      unit,
      placeholder: template.label,
      help_text: null,
      minimum_value: 0,
      maximum_value: 120,
      step_value: 0.25,
      is_required: false,
      sort_order: 1000 + index,
      is_active: true,
      created_at: '',
      updated_at: '',
      deleted_at: null,
    }));

  return [...configuredFields, ...fallbackFields];
}

function fallbackMeasurementTemplates(garmentName: string | undefined): MeasurementFieldTemplate[] {
  const family = garmentDesignFamilyFromName(garmentName ?? '');

  if (family === 'shirt') {
    return fields(['Neck', 'Chest', 'Waist', 'Hip', 'Shoulder', 'Sleeve Length', 'Shirt Length', 'Armhole', 'Bicep', 'Wrist', 'Cuff', 'Back Length', 'Front Length']);
  }

  if (family === 'suit') {
    return [
      ...fields(['Jacket Chest', 'Jacket Waist', 'Jacket Hip', 'Jacket Shoulder', 'Jacket Length', 'Jacket Sleeve Length', 'Jacket Bicep', 'Jacket Wrist', 'Jacket Neck', 'Jacket Back Length', 'Jacket Front Length']),
      ...fields(['Trouser Waist', 'Trouser Hip', 'Trouser Thigh', 'Trouser Knee', 'Trouser Bottom', 'Trouser Inseam', 'Trouser Outseam', 'Trouser Rise']),
    ];
  }

  if (family === 'pant') {
    return fields(['Waist', 'Hip', 'Thigh', 'Knee', 'Bottom', 'Inseam', 'Outseam', 'Rise']);
  }

  if (family === 'panjabi') {
    return fields(['Length', 'Chest', 'Waist', 'Hip', 'Shoulder', 'Sleeve Length', 'Armhole', 'Bicep', 'Wrist', 'Neck', 'Side Slit Length', 'Bottom Width']);
  }

  return fields(['Length', 'Chest', 'Waist', 'Hip', 'Shoulder', 'Sleeve Length']);
}

function fields(labels: string[]): MeasurementFieldTemplate[] {
  return labels.map((label) => ({ fieldKey: normalizedMeasurementToken(label), label }));
}

function normalizedMeasurementToken(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}
function FabricReferenceSection({
  item,
  error,
  onUpdate,
  onUploadStateChange,
}: {
  item: OrderItemFormValues;
  error?: string;
  onUpdate: (patch: Partial<OrderItemFormValues>) => void;
  onUploadStateChange: (isUploading: boolean) => void;
}) {
  const { currentShopId } = useShop();
  const inputId = useId();
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const mode = item.fabricReferenceMode ?? (item.fabricReferenceUrl ? 'url' : 'skip');
  const visibleError = uploadError || error;

  function setUploading(value: boolean) {
    setIsUploading(value);
    onUploadStateChange(value);
  }

  function chooseMode(nextMode: OrderItemFormValues['fabricReferenceMode']) {
    setUploadError('');

    if (nextMode === 'skip') {
      onUpdate({ fabricReferenceMode: 'skip', fabricReferenceUrl: '' });
      return;
    }

    onUpdate({ fabricReferenceMode: nextMode });
  }

  async function uploadFabricImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    const validationError = validateImageFile(file);

    if (validationError) {
      setUploadError(validationError);
      return;
    }

    if (!currentShopId) {
      setUploadError('Select an active shop before uploading a fabric image.');
      return;
    }

    setUploadError('');
    setUploading(true);

    try {
      const result = await uploadImageToStorage({
        bucket: 'order-fabric-images',
        shopId: currentShopId,
        folder: `orders/${item.id}`,
        file,
      });
      onUpdate({ fabricReferenceMode: 'upload', fabricReferenceUrl: result.publicUrl });
    } catch (uploadErrorValue) {
      setUploadError(uploadErrorValue instanceof Error ? uploadErrorValue.message : 'Fabric image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="rounded-lg border border-brand-200 bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-950">Fabric / Cloth Reference</h3>
      <p className="mt-1 text-sm text-slate-600">Add the customer's selected fabric image, use URL, or skip.</p>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => chooseMode('upload')}
          className={cn('inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm border px-3 text-sm font-semibold', mode === 'upload' ? 'border-brand-700 bg-brand-900 text-white' : 'border-brand-200 bg-white text-slate-700 hover:bg-brand-50')}
        >
          <Upload aria-hidden="true" className="h-4 w-4" />
          Upload Image
        </button>
        <button
          type="button"
          onClick={() => chooseMode('url')}
          className={cn('inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm border px-3 text-sm font-semibold', mode === 'url' ? 'border-brand-700 bg-brand-900 text-white' : 'border-brand-200 bg-white text-slate-700 hover:bg-brand-50')}
        >
          <LinkIcon aria-hidden="true" className="h-4 w-4" />
          Use URL
        </button>
        <button
          type="button"
          onClick={() => chooseMode('skip')}
          className={cn('inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm border px-3 text-sm font-semibold', mode === 'skip' ? 'border-brand-700 bg-brand-900 text-white' : 'border-brand-200 bg-white text-slate-700 hover:bg-brand-50')}
        >
          <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
          Skip
        </button>
      </div>

      {mode === 'upload' ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_12rem]">
          <label htmlFor={inputId} className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-brand-300 bg-brand-50 p-4 text-center text-sm text-slate-600 hover:bg-brand-100">
            <Upload aria-hidden="true" className="mb-2 h-5 w-5 text-brand-700" />
            {isUploading ? 'Uploading fabric image...' : item.fabricReferenceUrl ? 'Change image' : 'Upload fabric image'}
            <input id={inputId} type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" className="sr-only" onChange={(event) => void uploadFabricImage(event)} />
          </label>
          {item.fabricReferenceUrl ? (
            <div className="space-y-2">
              <ThumbnailImage src={item.fabricReferenceUrl} className="h-32 w-full rounded-lg border border-slate-200" emptyText="Skipped" />
              <button type="button" onClick={() => onUpdate({ fabricReferenceUrl: '' })} className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-brand-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-brand-50">
                <X aria-hidden="true" className="h-4 w-4" />
                Remove
              </button>
            </div>
          ) : (
            <div className="flex h-32 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-sm text-slate-500">No fabric image</div>
          )}
        </div>
      ) : null}

      {mode === 'url' ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_12rem]">
          <TextField label="Fabric image URL" placeholder="Paste fabric/reference image URL" value={item.fabricReferenceUrl ?? ''} error={error} onChange={(event) => onUpdate({ fabricReferenceMode: 'url', fabricReferenceUrl: event.target.value })} />
          {item.fabricReferenceUrl ? (
            <ThumbnailImage src={item.fabricReferenceUrl} className="h-32 w-full rounded-lg border border-slate-200" emptyText="Skipped" />
          ) : (
            <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-brand-300 bg-brand-50 text-sm text-slate-500">No URL</div>
          )}
        </div>
      ) : null}

      {mode === 'skip' ? (
        <div className="mt-4 inline-flex min-h-9 items-center rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">Skipped</div>
      ) : null}

      {visibleError ? <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{visibleError}</p> : null}
    </section>
  );
}

function ItemPreviewSummary({
  item,
  garment,
  measurements,
}: {
  item: OrderItemFormValues;
  garment: GarmentType | undefined;
  measurements: MeasurementSet[];
}) {
  const measurementValues = measurementValuesForItem(item, measurements);
  const styleCount = Object.values(item.styleValues).filter((value) => value !== '' && value !== null && value !== undefined).length;
  const measurementCount = Object.values(measurementValues).filter((value) => value !== '' && value !== null && value !== undefined).length;
  const fabricStatus = item.fabricReferenceUrl ? 'Added' : 'Skipped';

  return (
    <section className="rounded-lg border border-brand-200 bg-brand-50 p-4">
      <h3 className="text-sm font-semibold text-slate-950">Order item status</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-[8rem_1fr]">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase text-slate-500">Fabric / Cloth Reference</p>
          <ThumbnailImage src={item.fabricReferenceUrl} className="h-32 w-full rounded-lg border border-slate-200" emptyText="Skipped" />
        </div>
        <div className="grid content-center gap-2 text-sm">
          <SummaryLine label="Garment item" value={garment?.name ?? 'Not selected'} />
          <SummaryLine label="Design summary" value={designSummaryFromSnapshot(item.designSnapshot)} />
          <SummaryLine label="Style choices" value={String(styleCount) + ' selected'} />
          <SummaryLine label="Measurements" value={String(measurementCount) + ' entered'} />
          <SummaryLine label="Fabric reference" value={fabricStatus} />
        </div>
      </div>
    </section>
  );
}

type MeasurementDesignGuidance = {
  title: string;
  notes: string[];
  fieldHints: string[];
};

function NewMeasurementEditor({
  item,
  garmentName,
  designSnapshot,
  fields,
  isLoading,
  error,
  fieldErrors,
  onUpdate,
}: {
  item: OrderItemFormValues;
  garmentName: string;
  designSnapshot: Record<string, unknown>;
  fields: MeasurementField[];
  isLoading: boolean;
  error?: string;
  fieldErrors: Record<string, string>;
  onUpdate: (patch: Partial<OrderItemFormValues>) => void;
}) {
  const guidance = measurementGuidanceForDesignSelection(garmentName, designSnapshot, item.styleValues);
  const designModel = designModelFromSnapshot(designSnapshot);
  const relevantFields = relevantMeasurementFields(fields, designSnapshot);
  const orderedFields = orderMeasurementFieldsByDesign(relevantFields, guidance.fieldHints);
  const measurementSections = measurementSectionsForGarment(garmentName, orderedFields);

  return (
    <div className="mt-4">

      <section className="mt-4 rounded-lg border border-brand-200 bg-brand-50 p-4" data-testid="adaptive-measurement-guidance">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Measurements based on final style</p>
        <h3 className="mt-1 text-base font-semibold text-slate-950">{designModel?.modelName ?? guidance.title}</h3>
        {designModel?.measurementProfile ? (
          <p className="mt-1 text-sm font-medium text-slate-700">Profile: {designModel.measurementProfile.replace(/_/g, ' ')}</p>
        ) : null}
        <ul className="mt-2 grid gap-1 text-sm leading-6 text-slate-700">
          {guidance.notes.map((note) => <li key={note}> {note}</li>)}
        </ul>
      </section>

      {isLoading ? <p className="mt-3 text-sm text-slate-500">Loading measurement fields...</p> : null}
      {!isLoading && fields.length === 0 ? <p className="mt-3 text-sm text-slate-500">No measurement fields available for this garment.</p> : null}
      {error ? <p className="mt-3 text-sm font-medium text-red-600">{error}</p> : null}
      {orderedFields.length > 0 ? (
        <div className="mt-4 space-y-4">
          {measurementSections.map((section) => (
            <section key={section.title} className="rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-700">{section.title}</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {section.fields.map((field) => (
                  <DynamicField
                    key={field.id}
                    id={`${item.id}-measurement-${field.field_key}`}
                    label={field.label}
                    labelBn={field.label_bn}
                    type={field.field_type}
                    value={item.measurementValues[field.field_key] as string | number | boolean | string[] | null | undefined}
                    required={field.is_required}
                    unitLabel={formatMeasurementUnit(item.measurementUnit)}
                    placeholder={measurementPlaceholder(field.label, item.measurementUnit)}
                    helpText={field.help_text}
                    minimum={field.minimum_value}
                    maximum={field.maximum_value}
                    step={field.step_value}
                    options={[]}
                    error={fieldErrors[field.field_key]}
                    onChange={(value) => onUpdate({ measurementValues: { ...item.measurementValues, [field.field_key]: value } })}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function measurementGuidanceForDesignSelection(garmentName: string, snapshot: Record<string, unknown>, itemStyleValues: Record<string, unknown>): MeasurementDesignGuidance {
  const family = garmentDesignFamilyFromName(garmentName);
  const styleValues = { ...styleValuesFromDesignSnapshot(snapshot), ...itemStyleValues };
  const selectedText = Object.values(styleValues).map(displayMeasurementGuideValue).join(' ').toLowerCase();
  const notes = new Set<string>();
  const fieldHints = new Set<string>();

  function add(note: string, hints: string[]) {
    notes.add(note);
    hints.forEach((hint) => fieldHints.add(hint));
  }

  if (family === 'shirt') {
    add('Confirm length, chest, shoulder, and waist.', ['shirt_length', 'length', 'chest', 'shoulder', 'waist']);
    if (selectedText.includes('full sleeve')) add('Full Sleeve selected: include sleeve length, cuff, and wrist.', ['sleeve_length', 'sleeve', 'cuff', 'wrist']);
    if (selectedText.includes('short sleeve') || selectedText.includes('half sleeve')) add('Short sleeve selected: cuff and wrist can stay optional.', ['sleeve_length', 'sleeve_opening']);
    if (selectedText.includes('sleeveless')) add('Sleeveless selected: armhole matters more than cuff or wrist.', ['armhole', 'shoulder']);
    if (selectedText.includes('french cuff')) add('French Cuff selected: check cuff depth and wrist comfort.', ['cuff', 'wrist']);
    const pocketStyle = displayMeasurementGuideValue(styleValues.pocket_type).toLowerCase();
    if (pocketStyle && !pocketStyle.includes('no pocket')) add('Pocket selected: confirm pocket position if the measurement profile supports it.', ['pocket_position', 'pocket']);
  } else if (family === 'suit') {
    add('Confirm jacket chest, shoulder, length, waist, and sleeve.', ['jacket_chest', 'chest', 'shoulder', 'jacket_length', 'length', 'waist', 'sleeve_length']);
    add('Suit includes trouser measurements too.', ['trouser_waist', 'pant_length', 'inseam', 'hip', 'thigh', 'bottom']);
    if (selectedText.includes('turn up') || selectedText.includes('french cuff')) add('Trouser cuff selected: include bottom and cuff depth.', ['bottom', 'cuff', 'hem']);
  } else if (family === 'pant') {
    add('Confirm waist, hip, length, thigh, knee, and bottom.', ['waist', 'hip', 'pant_length', 'length', 'thigh', 'knee', 'bottom']);
    if (selectedText.includes('turn up') || selectedText.includes('french cuff')) add('Turn-up selected: include bottom and cuff measurement.', ['bottom', 'cuff', 'hem']);
    if (selectedText.includes('high waist') || selectedText.includes('low rise') || selectedText.includes('mid rise')) add('Rise selected: confirm rise depth.', ['rise']);
  } else if (family === 'panjabi') {
    add('Confirm length, chest, shoulder, sleeve, and waist.', ['panjabi_length', 'length', 'chest', 'shoulder', 'sleeve_length', 'waist']);
    if (selectedText.includes('slit')) add('Side Slit selected: include slit length and hem sweep.', ['side_slit', 'slit', 'hem', 'bottom']);
    if (selectedText.includes('sleeveless')) add('Sleeveless selected: confirm armhole and shoulder.', ['armhole', 'shoulder']);
  } else {
    add('Confirm key body measurements for this garment.', ['length', 'chest', 'waist', 'shoulder', 'sleeve_length', 'hip']);
  }

  return {
    title: `${garmentName} measurement focus`,
    notes: Array.from(notes).slice(0, 4),
    fieldHints: Array.from(fieldHints),
  };
}

function orderMeasurementFieldsByDesign(fields: MeasurementField[], fieldHints: string[]): MeasurementField[] {
  return [...fields].sort((left, right) => {
    const leftRank = measurementFieldRank(left, fieldHints);
    const rightRank = measurementFieldRank(right, fieldHints);

    if (leftRank !== rightRank) return leftRank - rightRank;
    return left.sort_order - right.sort_order;
  });
}

function measurementFieldRank(field: MeasurementField, fieldHints: string[]): number {
  const haystack = `${field.field_key} ${field.label}`.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const matchIndex = fieldHints.findIndex((hint) => haystack.includes(hint.toLowerCase().replace(/[^a-z0-9]+/g, '_')));

  return matchIndex >= 0 ? matchIndex : fieldHints.length + field.sort_order;
}

function displayMeasurementGuideValue(value: unknown): string {
  if (Array.isArray(value)) return value.map(displayMeasurementGuideValue).filter(Boolean).join(' ');
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return '';
}
export function PreviewGarmentStep({
  items,
  garments,
  designs,
  measurements,
  onBackToStyle,
  onBackToMeasurement,
  onContinue,
}: {
  items: OrderItemFormValues[];
  garments: GarmentType[];
  designs: GarmentDesign[];
  measurements: MeasurementSet[];
  onBackToStyle?: () => void;
  onBackToMeasurement?: () => void;
  onContinue?: () => void;
}) {
  return (
    <div className="space-y-5">
      {items.map((item, index) => {
        const garment = garments.find((entry) => entry.id === item.garmentTypeId);
        const design = designs.find((entry) => entry.id === item.designId) ?? null;
        const measurementValues = measurementValuesForItem(item, measurements);
        const fabricReferenceUrl = item.fabricReferenceUrl || null;
        const previewSummary = buildPreviewSummary({
          garmentName: garment?.name ?? 'Garment',
          design,
          item: { ...item, fabricReferenceUrl: fabricReferenceUrl ?? '' },
          measurementValues,
        });

        const designDetailStyleValues = styleValuesFromDesignSnapshot(item.designSnapshot);

        return (
          <div key={item.id} className="space-y-4">
            <GarmentDesignPreview
              garmentName={garment?.name ?? 'Garment'}
              designSnapshot={recordFromUnknown(item.designSnapshot)}
              measurementValues={measurementValues}
              measurementUnit={item.measurementUnit}
              fabricReferenceUrl={fabricReferenceUrl}
            />
            <GarmentPreviewCard
              title={`Item ${index + 1} estimated garment preview`}
              garmentName={garment?.name ?? 'Garment'}
              designName={design?.design_name}
              styleCategory={design?.style_category}
              previewImageUrl={design?.preview_image_url}
              fabricReferenceUrl={fabricReferenceUrl}
              previewVideoUrl={design?.preview_video_url ?? item.previewVideoUrl}
              measurementValues={measurementValues}
              measurementUnit={item.measurementUnit}
              styleValues={{ ...designDetailStyleValues, ...item.styleValues }}
              previewSummary={previewSummary}
            />
          </div>
        );
      })}
      <div className="no-print flex flex-col gap-2 rounded-lg border border-brand-200 bg-brand-50 p-3 sm:flex-row sm:items-center sm:justify-end">
        {onBackToStyle ? (
          <button type="button" onClick={onBackToStyle} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm border border-brand-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-brand-50">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to Design Details
          </button>
        ) : null}
        {onBackToMeasurement ? (
          <button type="button" onClick={onBackToMeasurement} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm border border-brand-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-brand-50">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to Measurement
          </button>
        ) : null}
        {onContinue ? (
          <button type="button" onClick={onContinue} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">
            Continue
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function PaymentDeliveryStep({
  values,
  garments,
  members,
  canAssign,
  setValues,
  onUpdateItem,
  errors,
}: {
  values: OrderWizardValues;
  garments: GarmentType[];
  members: Array<{ user_id: string; role: string }>;
  canAssign: boolean;
  setValues: Dispatch<SetStateAction<OrderWizardValues>>;
  onUpdateItem: (itemId: string, patch: Partial<OrderItemFormValues>) => void;
  errors: Record<string, string>;
}) {
  const subtotalValue = subtotal(values.items);
  const totalValue = totalAfterDiscount(values.items, values.discountAmount);
  const dueValue = dueAfterAdvance(values);

  return (
    <div className="space-y-5">
      <section className="software-panel">
        <h2 className="software-panel-title">Item Pricing & Assignment</h2>
        <div className="space-y-3 p-3">
        {values.items.map((item, index) => {
          const garment = garments.find((entry) => entry.id === item.garmentTypeId);

          return (
            <article key={item.id} className="border border-[var(--panel-border)] bg-slate-50 p-3">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-semibold text-slate-950">Item {index + 1}: {garment?.name ?? 'Garment'}</h3>
                <span className="text-sm font-semibold text-slate-600">Total {formatCurrency(lineTotal(item))}</span>
              </div>
              <div className="software-form-grid mt-3">
                <TextField label="Quantity *" type="number" inputMode="numeric" placeholder="1" value={item.quantity} error={errors['items.' + index + '.quantity']} onChange={(event) => onUpdateItem(item.id, { quantity: Number(event.target.value) })} />
                <TextField label="Unit price" type="number" inputMode="decimal" placeholder="2500" value={item.unitPrice} error={errors['items.' + index + '.unitPrice']} onChange={(event) => onUpdateItem(item.id, { unitPrice: Number(event.target.value) })} />
                <TextField label="Total price" value={formatCurrency(lineTotal(item))} readOnly />
                <TextField label="Item delivery date" type="date" value={item.itemDeliveryDate ?? ''} onChange={(event) => onUpdateItem(item.id, { itemDeliveryDate: event.target.value })} />
                {canAssign ? (
                  <SelectBox
                    label="Assigned worker"
                    value={item.assignedTo ?? ''}
                    onChange={(value) => onUpdateItem(item.id, { assignedTo: value })}
                    options={[{ value: '', label: 'Unassigned' }, ...members.map((member, memberIndex) => ({ value: member.user_id, label: memberOptionLabel(member.role, memberIndex) }))]}
                  />
                ) : null}
                <TextAreaField label="General instruction" placeholder="Example: Keep loose fit, add inner pocket, urgent delivery" value={item.specialInstructions ?? ''} onChange={(event) => onUpdateItem(item.id, { specialInstructions: event.target.value })} className="xl:col-span-3" />
              </div>
            </article>
          );
        })}
        </div>
      </section>
      <section className="software-panel">
        <h2 className="software-panel-title">Payment & Delivery</h2>
        <div className="software-form-grid p-3">
        <TextField label="Order date *" type="date" value={values.orderDate} error={errors.orderDate} onChange={(event) => setValues((current) => ({ ...current, orderDate: event.target.value }))} />
        <TextField label="Trial date" type="date" value={values.trialDate ?? ''} onChange={(event) => setValues((current) => ({ ...current, trialDate: event.target.value }))} />
        <TextField label="Delivery date *" type="date" value={values.deliveryDate ?? ''} error={errors.deliveryDate} onChange={(event) => setValues((current) => ({ ...current, deliveryDate: event.target.value }))} />
        <SelectBox label="Production priority" value={values.priority} onChange={(value) => setValues((current) => ({ ...current, priority: value as OrderWizardValues['priority'] }))} options={orderPriorities.map((priority) => ({ value: priority, label: priority }))} />
        <TextField label="Discount" type="number" inputMode="decimal" placeholder="0" value={values.discountAmount} error={errors.discountAmount} onChange={(event) => setValues((current) => ({ ...current, discountAmount: Number(event.target.value) }))} />
        <TextField label="Advance payment" type="number" inputMode="decimal" placeholder="1000" value={values.advanceAmount} error={errors.advanceAmount} onChange={(event) => setValues((current) => ({ ...current, advanceAmount: Number(event.target.value) }))} />
        <SelectBox label="Payment method" value={values.paymentMethod} onChange={(value) => setValues((current) => ({ ...current, paymentMethod: value as OrderWizardValues['paymentMethod'] }))} options={paymentMethods.map((method) => ({ value: method, label: paymentMethodText(method) }))} />
        <TextField label="Payment reference" placeholder="Cash memo or transaction reference" value={values.paymentReference ?? ''} onChange={(event) => setValues((current) => ({ ...current, paymentReference: event.target.value }))} />
        <TextAreaField label="General order notes" placeholder="Delivery or customer-level instruction" value={values.notes ?? ''} onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))} className="md:col-span-2" />
        </div>
      </section>

      <div className="grid gap-px border border-[var(--panel-border)] bg-[var(--panel-border)] sm:grid-cols-5">
        <Summary label="Subtotal" value={formatCurrency(subtotalValue)} />
        <Summary label="Discount" value={formatCurrency(values.discountAmount)} />
        <Summary label="Total" value={formatCurrency(totalValue)} />
        <Summary label="Advance" value={formatCurrency(values.advanceAmount)} />
        <Summary label="Due" value={formatCurrency(dueValue)} />
      </div>
    </div>
  );
}

function memberOptionLabel(role: string, index: number): string {
  return role.replace(/_/g, ' ') + ' ' + String(index + 1);
}

function paymentMethodText(method: string): string {
  return method.replace(/_/g, ' ');
}

export function FinalPreviewStep({
  values,
  customerDraft,
  selectedCustomer,
  garments,
  measurements,
  subtotalValue,
  totalValue,
  dueValue,
}: {
  values: OrderWizardValues;
  customerDraft: CustomerDraft;
  selectedCustomer: Customer | CustomerListItem | null;
  garments: GarmentType[];
  measurements: MeasurementSet[];
  subtotalValue: number;
  totalValue: number;
  dueValue: number;
}) {
  const customerName = customerDraft.name || selectedCustomer?.name || 'Not set';
  const customerPhone = customerDraft.phone || selectedCustomer?.phone || 'Not set';
  const customerAddress = customerDraft.address || selectedCustomer?.address || 'Not set';

  return (
    <div className="agreement-preview space-y-3">
      <div className="agreement-preview-actions no-print flex flex-col gap-2 border border-slate-300 bg-slate-50 p-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">A4 Customer Document</p>
          <p className="text-sm font-semibold text-slate-900">Review the agreement with the customer before confirming the order.</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-9 items-center justify-center gap-2 rounded-sm bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800"
        >
          <Printer aria-hidden="true" className="h-4 w-4" />
          Print Agreement / Order Sheet
        </button>
      </div>

      <article
        className="agreement-sheet"
        data-testid="final-a4-agreement"
        data-a4-page-count="1"
        aria-label="Customer agreement and order sheet"
      >
        <header className="agreement-header">
          <div className="agreement-brand">
            <div className="agreement-logo">
              <img src={appBrand.logoUrl} alt={`${appBrand.name} logo`} />
            </div>
            <div>
              <h2>{appBrand.name}</h2>
              <p className="agreement-subtitle">{appBrand.subtitle}</p>
              <p>{appBrand.phone} · {appBrand.address}</p>
            </div>
          </div>
          <div className="agreement-title-block">
            <p className="agreement-kicker">Customer Agreement</p>
            <h3>Tailoring Order Sheet</h3>
            <p><strong>Order / Token:</strong> Will be generated</p>
            <p><strong>Order date:</strong> {formatDate(values.orderDate)}</p>
          </div>
        </header>

        <div className="agreement-top-grid">
          <AgreementSection title="Customer Information">
            <div className="agreement-field-grid">
              <AgreementField label="Name" value={customerName} />
              <AgreementField label="Mobile" value={customerPhone} />
              <AgreementField label="Alternative Mobile" value={customerDraft.alternativePhone || selectedCustomer?.alternative_phone || 'Not set'} />
              <AgreementField label="Email" value={customerDraft.email || selectedCustomer?.email || 'Not set'} />
              <AgreementField label="Address" value={customerAddress} wide />
            </div>
          </AgreementSection>

          <AgreementSection title="Delivery & Order Terms">
            <div className="agreement-field-grid">
              <AgreementField label="Trial date" value={formatDate(values.trialDate)} />
              <AgreementField label="Delivery date" value={formatDate(values.deliveryDate)} />
              <AgreementField label="Priority" value={values.priority.replace(/_/g, ' ')} />
              <AgreementField label="Payment method" value={paymentMethodText(values.paymentMethod)} />
              <AgreementField label="Payment reference" value={values.paymentReference || 'Not set'} wide />
            </div>
          </AgreementSection>
        </div>

        <section className="agreement-items" aria-labelledby="agreement-garment-information">
          <h3 id="agreement-garment-information" className="agreement-section-heading">Garment Information & Accepted Specifications</h3>
          {values.items.map((item, index) => {
            const garment = garments.find((entry) => entry.id === item.garmentTypeId);
            const garmentName = garment?.name ?? 'Garment';
            const measurementValues = measurementValuesForItem(item, measurements);
            const designEntries = designSelectionEntriesFromSnapshot(item.designSnapshot);
            const designModel = designModelFromSnapshot(item.designSnapshot);
            const designImages = agreementDesignOptionEntries(item.designSnapshot, garmentName).slice(0, 6);
            const fabricReferenceUrl = item.fabricReferenceUrl || null;

            return (
              <article key={item.id} className="agreement-item">
                <div className="agreement-item-heading">
                  <div>
                    <p>Item {index + 1}</p>
                    <h4>{garmentName}</h4>
                  </div>
                  <div className="agreement-item-meta">
                    <span>Qty <strong>{item.quantity}</strong></span>
                    <span>Delivery <strong>{formatDate(item.itemDeliveryDate || values.deliveryDate)}</strong></span>
                    <span>Model <strong>{designModel?.modelName ?? 'Custom design'}</strong></span>
                  </div>
                </div>

                <div className="agreement-item-grid">
                  <AgreementSection title="Design Selection Summary" compact>
                    {designModel ? <p className="agreement-model-name">Garment Design Model: {designModel.modelName}</p> : null}
                    {designEntries.length === 0 ? (
                      <p className="agreement-empty">No design details selected.</p>
                    ) : (
                      <dl className="agreement-design-list">
                        {designEntries.map((entry) => (
                          <div key={entry.key}>
                            <dt>{entry.label}</dt>
                            <dd>{entry.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </AgreementSection>

                  <AgreementSection title="Measurement Summary" compact>
                    <PreviewMeasurementTable values={measurementValues} measurementUnit={item.measurementUnit} />
                  </AgreementSection>

                  <AgreementSection title="Design & Fabric References" compact>
                    <div className="agreement-reference-grid">
                      {designModel ? <GarmentDesignModelVisual model={designModel} className="agreement-model-image" /> : null}
                      <ThumbnailImage src={fabricReferenceUrl} className="agreement-fabric-image" emptyText="Fabric skipped" />
                    </div>
                    {designImages.length > 0 ? (
                      <div className="agreement-design-images" aria-label="Selected design option images">
                        {designImages.map((entry) => (
                          <DesignOptionThumbnail
                            key={entry.key}
                            imageUrl={entry.imageCandidates[0]}
                            fallbackImageUrls={entry.imageCandidates.slice(1)}
                            fallbackSvgIconKey={entry.fallbackSvgIconKey}
                            svgIconKey={entry.svgIconKey}
                            label={entry.optionName}
                            fallbackLabel={`${entry.categoryName}: ${entry.optionName}`}
                            className="agreement-design-thumb"
                          />
                        ))}
                      </div>
                    ) : <p className="agreement-empty">No selected option images.</p>}
                  </AgreementSection>
                </div>

                {item.specialInstructions ? (
                  <p className="agreement-instruction"><strong>Special instruction:</strong> {item.specialInstructions}</p>
                ) : null}
              </article>
            );
          })}
        </section>

        <section className="agreement-payment" aria-labelledby="agreement-payment-summary">
          <h3 id="agreement-payment-summary" className="agreement-section-heading">Payment Summary</h3>
          <div className="agreement-payment-grid">
            <AgreementField label="Subtotal" value={formatCurrency(subtotalValue)} />
            <AgreementField label="Discount" value={formatCurrency(values.discountAmount)} />
            <AgreementField label="Total" value={formatCurrency(totalValue)} />
            <AgreementField label="Advance" value={formatCurrency(values.advanceAmount)} />
            <AgreementField label="Due" value={formatCurrency(dueValue)} emphasis />
          </div>
        </section>

        {values.notes ? <p className="agreement-order-notes"><strong>Order notes:</strong> {values.notes}</p> : null}

        <footer className="agreement-footer">
          <p className="agreement-acceptance">The customer and store accept the measurements, design selections, references, prices, and delivery dates recorded on this sheet.</p>
          <div className="agreement-signatures">
            <SignatureLine label="Customer signature" />
            <SignatureLine label="Stylist / Staff signature" />
            <SignatureLine label="Owner / Manager signature" />
          </div>
          <p className="agreement-thanks">Thank you for choosing {appBrand.name}</p>
        </footer>
      </article>
    </div>
  );
}

type AgreementDesignOptionEntry = {
  key: string;
  categoryName: string;
  optionName: string;
  fallbackSvgIconKey?: string | null;
  svgIconKey?: string | null;
  imageCandidates: string[];
};

function agreementDesignOptionEntries(snapshot: unknown, garmentName: string): AgreementDesignOptionEntry[] {
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return [];
  const categories = (snapshot as { categories?: unknown }).categories;
  if (!Array.isArray(categories)) return [];
  const garmentType = garmentDesignFamilyFromName(garmentName);

  return categories.flatMap((category, categoryIndex) => {
    if (!category || typeof category !== 'object' || Array.isArray(category)) return [];
    const categoryRecord = category as Record<string, unknown>;
    const categoryKey = typeof categoryRecord.categoryKey === 'string' ? categoryRecord.categoryKey : `category_${categoryIndex}`;
    const categoryName = typeof categoryRecord.categoryName === 'string' ? categoryRecord.categoryName : 'Design detail';
    const selectedOptions = Array.isArray(categoryRecord.selectedOptions) ? categoryRecord.selectedOptions : [];

    return selectedOptions.flatMap((option, optionIndex) => {
      if (!option || typeof option !== 'object' || Array.isArray(option)) return [];
      const optionRecord = option as Record<string, unknown>;
      const optionKey = typeof optionRecord.optionKey === 'string' ? optionRecord.optionKey : `option_${optionIndex}`;
      const optionName = typeof optionRecord.optionName === 'string' ? optionRecord.optionName : 'Selected option';
      const preferredPaths = [optionRecord.thumbnailImage, optionRecord.previewImage, optionRecord.imageUrl]
        .map((value) => typeof value === 'string' ? value : null);

      return [{
        key: `${categoryKey}:${optionKey}`,
        categoryName,
        optionName,
        fallbackSvgIconKey: typeof optionRecord.fallbackSvgIconKey === 'string' ? optionRecord.fallbackSvgIconKey : null,
        svgIconKey: typeof optionRecord.svgIconKey === 'string' ? optionRecord.svgIconKey : null,
        imageCandidates: designAssetCandidatesForOption({ garmentType, categoryKey, optionKey, preferredPaths }),
      }];
    });
  });
}

function AgreementSection({ title, compact = false, children }: { title: string; compact?: boolean; children: ReactNode }) {
  return (
    <section className={cn('agreement-section', compact ? 'agreement-section--compact' : null)}>
      <h4>{title}</h4>
      {children}
    </section>
  );
}

function AgreementField({ label, value, wide = false, emphasis = false }: { label: string; value: string; wide?: boolean; emphasis?: boolean }) {
  return (
    <div className={cn('agreement-field', wide ? 'agreement-field--wide' : null, emphasis ? 'agreement-field--emphasis' : null)}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
export function PreviewMeasurementTable({
  values,
  measurementUnit,
}: {
  values: Record<string, unknown>;
  measurementUnit: MeasurementUnit;
}) {
  const entries = measurementDisplayEntries(values, measurementUnit);

  if (entries.length === 0) {
    return <p className="text-sm text-slate-500">No measurement entered.</p>;
  }

  return (
    <table className="w-full border-collapse text-sm">
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.key}>
            <th className="border border-slate-200 bg-slate-50 px-2 py-1 text-left text-xs font-semibold uppercase text-slate-500">{entry.label}</th>
            <td className="border border-slate-200 px-2 py-1 font-semibold text-slate-950">{entry.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SignatureLine({ label }: { label: string }) {
  return <div className="border-t border-slate-900 pt-2 text-center text-xs font-semibold uppercase text-slate-700">{label}</div>;
}

function SelectBox({
  label,
  value,
  options,
  error,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="group block space-y-1">
      <span className="flex min-h-6 items-center border-l-2 border-brand-600 bg-slate-50 px-2 text-[0.7rem] font-semibold uppercase tracking-[0.03em] text-slate-700">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'min-h-9 w-full rounded-sm border border-slate-400 bg-white px-2.5 text-sm outline-none transition hover:border-slate-500 focus:border-brand-700 focus:ring-1 focus:ring-brand-200',
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : null,
        )}
      >
        {options.some((option) => option.value === '') ? null : <option value="">Select</option>}
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {error ? <span className="block text-sm font-medium text-red-600">{error}</span> : null}
    </label>
  );
}


function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-brand-200 bg-white p-3 shadow-sm">
      <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function Snapshot({
  title,
  values,
  measurementUnit,
}: {
  title: string;
  values: Record<string, unknown>;
  measurementUnit?: MeasurementUnit;
}) {
  const entries = measurementUnit ? measurementDisplayEntries(values, measurementUnit) : displayEntries(values);
  if (entries.length === 0) return null;

  return (
    <div className="mt-3 rounded-lg border border-brand-200 bg-white p-3 text-sm shadow-sm">
      <p className="font-semibold text-slate-900">{title}</p>
      <dl className="mt-2 grid gap-2 sm:grid-cols-2">
        {entries.map((entry) => (
          <div key={entry.key} className="min-w-0 rounded-lg bg-brand-50 px-3 py-2">
            <dt className="text-xs font-semibold uppercase text-slate-500">{entry.label}</dt>
            <dd className="mt-1 break-words font-medium text-slate-900">{entry.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 justify-between gap-3 rounded-lg bg-white px-3 py-2 shadow-sm">
      <span className="text-slate-500">{label}</span>
      <span className="break-words text-right font-semibold text-slate-950">{value}</span>
    </div>
  );
}
