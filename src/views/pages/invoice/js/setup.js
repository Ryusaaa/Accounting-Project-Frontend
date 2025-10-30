import { useComputed } from './computed';
import { useFunctions } from './functions';
import { useHelpers } from './helpers';
import { state } from './state';

export function setupInvoiceForm() {
    const { form, fieldErrors, errorMessage, loading, showPenawaranModal, showClientModal, showAddItemModal, id } = state;

    const computed = useComputed();
    const functions = useFunctions();
    const helpers = useHelpers();

    return {
        // State
        form,
        fieldErrors,
        errorMessage,
        loading,
        showPenawaranModal,
        showClientModal,
        showAddItemModal,
        id,

        // Computed
        selectedPenawaranTermins: computed.selectedPenawaranTermins,
        selectedClientName: computed.selectedClientName,
        selectedClientAddress: computed.selectedClientAddress,
        calculateSubtotal: computed.calculateSubtotal,
        calculatePPN: computed.calculatePPN,
        calculateTotal: computed.calculateTotal,

        // Methods
        ...functions,

        // Helpers
        ...helpers
    };
}
