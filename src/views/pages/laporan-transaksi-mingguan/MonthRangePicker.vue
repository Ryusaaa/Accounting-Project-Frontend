<script setup>
import Calendar from 'primevue/calendar';
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';

const props = defineProps({
    modelValue: {
        type: Array,
        default: null
    },
    placeholder: {
        type: String,
        default: 'Pilih Rentang Tanggal/Bulan'
    },
    disabled: {
        type: Boolean,
        default: false
    },
    defaultMode: {
        type: String,
        default: 'month', // 'month' or 'date'
        validator: (value) => ['month', 'date'].includes(value)
    },
    onlyMonth: {
        type: Boolean,
        default: false
    }
});

const emit = defineEmits(['update:modelValue', 'change']);

const isOpen = ref(false);
const selectionMode = ref(props.defaultMode);
const currentYear = ref(new Date().getFullYear());

// Month selection data
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const selectedRange = ref(null);
const tempSelection = reactive({
    start: null,
    end: null
});

// Date selection data
const dateRange = ref(null);

// Shortcuts for different modes
const monthShortcuts = [
    { label: 'This Year', months: 12, offset: 0 },
    { label: 'Last 6 Months', months: 6, offset: 0 },
    { label: 'Last 3 Months', months: 3, offset: 0 }
];

const dateShortcuts = [
    { label: 'Today', days: 0 },
    { label: 'Last 7 Days', days: 7 },
    { label: 'Last 30 Days', days: 30 },
    { label: 'Last 90 Days', days: 90 },
    { label: 'This Month', type: 'current_month' },
    { label: 'Last Month', type: 'last_month' }
];

const currentShortcuts = computed(() => {
    return selectionMode.value === 'month' ? monthShortcuts : dateShortcuts;
});

const canApply = computed(() => {
    if (selectionMode.value === 'month') {
        return !!tempSelection.start;
    } else {
        return dateRange.value && dateRange.value.length === 2;
    }
});

const hasSelection = computed(() => {
    if (selectionMode.value === 'month') {
        return !!tempSelection.start;
    } else {
        return dateRange.value && dateRange.value.length === 2;
    }
});

const toggleDropdown = () => {
    if (props.disabled) return;
    isOpen.value = !isOpen.value;
    if (isOpen.value) {
        initializeFromModelValue();
    }
};

const closeDropdown = () => {
    isOpen.value = false;
};

const switchMode = (mode) => {
    selectionMode.value = mode;
    // Clear temporary selections when switching modes
    if (mode === 'month') {
        dateRange.value = null;
    } else {
        tempSelection.start = null;
        tempSelection.end = null;
    }
};

const changeYear = (direction) => {
    currentYear.value += direction;
};

const selectMonth = (monthIndex) => {
    const selected = {
        year: currentYear.value,
        month: monthIndex
    };

    if (!tempSelection.start || (tempSelection.start && tempSelection.end)) {
        // First selection or reset
        tempSelection.start = selected;
        tempSelection.end = null;
    } else if (tempSelection.start && !tempSelection.end) {
        // Second selection
        const startDate = new Date(tempSelection.start.year, tempSelection.start.month);
        const endDate = new Date(selected.year, selected.month);

        if (endDate >= startDate) {
            tempSelection.end = selected;
        } else {
            // If selected month is before start, make it the new start
            tempSelection.end = tempSelection.start;
            tempSelection.start = selected;
        }
    }
};

const getMonthClass = (monthIndex) => {
    const isCurrentMonth = new Date().getFullYear() === currentYear.value && new Date().getMonth() === monthIndex;

    let classes = ['border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300'];

    if (isCurrentMonth) {
        classes.push('bg-green-50 border-green-300 text-green-700 dark:bg-green-900 dark:border-green-600 dark:text-green-300');
    } else {
        classes.push('hover:bg-gray-50 dark:hover:bg-gray-700');
    }

    // Check if this month is in temp selection
    if (tempSelection.start) {
        const currentDate = new Date(currentYear.value, monthIndex);
        const startDate = new Date(tempSelection.start.year, tempSelection.start.month);

        // Start month
        if (tempSelection.start.year === currentYear.value && tempSelection.start.month === monthIndex) {
            classes = ['bg-green-600 text-white border-green-600 hover:bg-green-700'];
        }
        // End month
        else if (tempSelection.end && tempSelection.end.year === currentYear.value && tempSelection.end.month === monthIndex) {
            classes = ['bg-green-600 text-white border-green-600 hover:bg-green-700'];
        }
        // Range months
        else if (tempSelection.end) {
            const endDate = new Date(tempSelection.end.year, tempSelection.end.month);
            if (currentDate > startDate && currentDate < endDate) {
                classes = ['bg-green-100 text-green-700 border-green-300 dark:bg-green-800 dark:text-green-200 dark:border-green-600'];
            }
        }
    }

    return classes.join(' ');
};

const applyShortcut = (shortcut) => {
    if (selectionMode.value === 'month') {
        applyMonthShortcut(shortcut);
    } else {
        applyDateShortcut(shortcut);
    }
};

const applyMonthShortcut = (shortcut) => {
    const today = new Date();
    let startDate, endDate;

    if (shortcut.quarter) {
        // Current quarter
        const currentQuarter = Math.floor(today.getMonth() / 3);
        startDate = new Date(today.getFullYear(), currentQuarter * 3, 1);
        endDate = new Date(today.getFullYear(), currentQuarter * 3 + 2, 1);
    } else if (shortcut.label === 'This Year') {
        startDate = new Date(today.getFullYear(), 0, 1);
        endDate = new Date(today.getFullYear(), 11, 1);
    } else {
        // Last N months
        endDate = new Date(today.getFullYear(), today.getMonth(), 1);
        startDate = new Date(today.getFullYear(), today.getMonth() - shortcut.months + 1, 1);
    }

    tempSelection.start = {
        year: startDate.getFullYear(),
        month: startDate.getMonth()
    };
    tempSelection.end = {
        year: endDate.getFullYear(),
        month: endDate.getMonth()
    };
};

const applyDateShortcut = (shortcut) => {
    const today = new Date();
    let startDate, endDate;

    if (shortcut.days !== undefined) {
        if (shortcut.days === 0) {
            // Today
            startDate = new Date(today);
            endDate = new Date(today);
        } else {
            // Last N days
            endDate = new Date(today);
            startDate = new Date(today);
            startDate.setDate(today.getDate() - shortcut.days + 1);
        }
    } else if (shortcut.type === 'current_month') {
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    } else if (shortcut.type === 'last_month') {
        startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        endDate = new Date(today.getFullYear(), today.getMonth(), 0);
    }

    dateRange.value = [startDate, endDate];
};

const applySelection = () => {
    let resultDateRange = null;

    if (selectionMode.value === 'month' && tempSelection.start) {
        selectedRange.value = {
            start: { ...tempSelection.start },
            end: tempSelection.end ? { ...tempSelection.end } : { ...tempSelection.start }
        };

        // Convert month range to date range
        const startDate = new Date(selectedRange.value.start.year, selectedRange.value.start.month, 1);
        const endDate = new Date(selectedRange.value.end.year, selectedRange.value.end.month + 1, 0); // Last day of end month
        resultDateRange = [startDate, endDate];
    } else if (selectionMode.value === 'date' && dateRange.value && dateRange.value.length === 2) {
        resultDateRange = [...dateRange.value];
    }

    if (resultDateRange) {
        emit('update:modelValue', resultDateRange);
        emit('change', resultDateRange);
    }

    closeDropdown();
};

const clearSelection = () => {
    selectedRange.value = null;
    tempSelection.start = null;
    tempSelection.end = null;
    dateRange.value = null;
    emit('update:modelValue', null);
    emit('change', null);
    closeDropdown();
};

const formatDisplayText = (start, end) => {
    if (!start) return '';

    const startText = `${months[start.month]} ${start.year}`;
    if (!end || (start.year === end.year && start.month === end.month)) {
        return startText;
    }

    const endText = `${months[end.month]} ${end.year}`;
    return `${startText} - ${endText}`;
};

const formatDateRange = (range) => {
    if (!range || range.length !== 2) return '';

    const start = new Date(range[0]);
    const end = new Date(range[1]);

    const startStr = start.toLocaleDateString('id-ID');
    const endStr = end.toLocaleDateString('id-ID');

    return startStr === endStr ? startStr : `${startStr} - ${endStr}`;
};

const initializeFromModelValue = () => {
    if (props.modelValue && props.modelValue.length === 2) {
        const startDate = new Date(props.modelValue[0]);
        const endDate = new Date(props.modelValue[1]);

        if (selectionMode.value === 'month') {
            selectedRange.value = {
                start: {
                    year: startDate.getFullYear(),
                    month: startDate.getMonth()
                },
                end: {
                    year: endDate.getFullYear(),
                    month: endDate.getMonth()
                }
            };
            tempSelection.start = { ...selectedRange.value.start };
            tempSelection.end = { ...selectedRange.value.end };
        } else {
            dateRange.value = [startDate, endDate];
        }
    }
};

// Handle clicks outside
const handleClickOutside = (event) => {
    if (isOpen.value && !event.target.closest('.month-range-picker')) {
        closeDropdown();
    }
};

onMounted(() => {
    document.addEventListener('click', handleClickOutside);
    initializeFromModelValue();
});

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside);
});

// Watch for external changes
watch(
    () => props.modelValue,
    (newValue) => {
        if (!newValue) {
            selectedRange.value = null;
            dateRange.value = null;
        } else if (newValue.length === 2) {
            initializeFromModelValue();
        }
    },
    { deep: true }
);
</script>

<template>
    <div class="month-range-picker">
        <div class="relative">
            <!-- Input Display -->
            <div @click="toggleDropdown" class="p-inputtext p-component flex items-center justify-between cursor-pointer" :class="{ 'p-focus': isOpen, 'p-disabled': disabled }">
                <span v-if="!selectedRange && !dateRange" class="text-gray-500">{{ placeholder }}</span>
                <span v-else-if="selectionMode === 'month'" class="font-medium">
                    {{ formatDisplayText(selectedRange?.start, selectedRange?.end) }}
                </span>
                <span v-else-if="selectionMode === 'date'" class="font-medium">
                    {{ formatDateRange(dateRange) }}
                </span>
                <i class="pi pi-calendar text-gray-400 ml-2"></i>
            </div>

            <!-- Dropdown Panel -->
            <div
                v-show="isOpen"
                :class="['month-picker-panel', onlyMonth ? 'month-picker-modal' : 'absolute top-full left-0 mt-1']"
                class="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-xl z-50"
                :style="onlyMonth ? '' : 'min-width: 420px'"
            >
                <div class="p-4">
                    <!-- Mode Toggle (hidden when onlyMonth) -->
                    <div v-if="!onlyMonth" class="flex mb-4 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                        <button
                            @click="switchMode('month')"
                            :class="['flex-1 px-3 py-2 text-sm font-medium rounded-md transition-all', selectionMode === 'month' ? 'bg-green-600 text-white shadow-sm' : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100']"
                        >
                            <i class="pi pi-calendar mr-2"></i>
                            Rentang Bulan
                        </button>
                        <button
                            @click="switchMode('date')"
                            :class="['flex-1 px-3 py-2 text-sm font-medium rounded-md transition-all', selectionMode === 'date' ? 'bg-green-600 text-white shadow-sm' : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100']"
                        >
                            <i class="pi pi-calendar-plus mr-2"></i>
                            Rentang Tanggal
                        </button>
                    </div>

                    <!-- Month Selection Mode -->
                    <div v-if="selectionMode === 'month'">
                        <!-- Header dengan tahun selector -->
                        <div class="flex items-center justify-between mb-4">
                            <button @click="changeYear(-1)" class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                <i class="pi pi-chevron-left text-sm"></i>
                            </button>
                            <h3 class="text-lg font-semibold dark:text-white">{{ currentYear }}</h3>
                            <button @click="changeYear(1)" class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                <i class="pi pi-chevron-right text-sm"></i>
                            </button>
                        </div>

                        <!-- Grid bulan -->
                        <div class="grid grid-cols-3 gap-2 mb-4">
                            <button v-for="(month, index) in months" :key="index" @click="selectMonth(index)" class="month-btn p-3 text-sm rounded-lg border transition-all duration-200" :class="getMonthClass(index)">
                                {{ month }}
                            </button>
                        </div>
                    </div>

                    <!-- Date Selection Mode -->
                    <div v-else-if="selectionMode === 'date' && !onlyMonth">
                        <div class="date-picker-container">
                            <Calendar v-model="dateRange" selectionMode="range" :manualInput="false" placeholder="Pilih Rentang Tanggal" showIcon iconDisplay="input" dateFormat="dd/mm/yy" showButtonBar :inline="true" class="w-full" />
                        </div>
                    </div>

                    <!-- Quick shortcuts (hidden in onlyMonth modal) -->
                    <div v-if="!onlyMonth" class="border-t border-gray-200 dark:border-gray-600 pt-3">
                        <div class="text-xs text-gray-600 dark:text-gray-400 mb-2 font-medium">Quick Select:</div>
                        <div class="flex flex-wrap gap-2">
                            <button
                                v-for="shortcut in currentShortcuts"
                                :key="shortcut.label"
                                @click="applyShortcut(shortcut)"
                                class="px-3 py-1 text-xs rounded-full bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900 dark:text-green-300 dark:hover:bg-green-800 transition-colors"
                            >
                                {{ shortcut.label }}
                            </button>
                        </div>
                    </div>

                    <!-- Footer buttons -->
                    <div class="border-t border-gray-200 dark:border-gray-600 pt-3 mt-3 flex justify-between">
                        <button v-if="!onlyMonth" @click="clearSelection" class="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">Clear</button>
                        <div class="flex gap-2 ml-auto">
                            <button @click="closeDropdown" class="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">Cancel</button>
                            <button @click="applySelection" :disabled="!canApply" class="px-4 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Apply</button>
                        </div>
                    </div>
                </div>

                <!-- Selection info -->
                <div v-if="hasSelection" class="px-4 py-2 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-300">
                    <span v-if="selectionMode === 'month'"> Selected: {{ formatDisplayText(tempSelection.start, tempSelection.end) }} </span>
                    <span v-else-if="selectionMode === 'date' && dateRange && dateRange.length === 2"> Selected: {{ formatDateRange(dateRange) }} </span>
                </div>
            </div>
        </div>

        <!-- Backdrop -->
        <div v-if="isOpen" @click="closeDropdown" class="fixed inset-0 z-40"></div>
    </div>
</template>

<style scoped>
.month-range-picker {
    position: relative;
    display: inline-block;
    width: 100%;
}

.month-picker-panel {
    max-width: 90vw;
    max-height: 80vh;
    overflow: auto;
}

.month-btn {
    min-height: 2.5rem;
    font-weight: 500;
}

.month-btn:focus {
    outline: 2px solid #16a34a;
    outline-offset: 2px;
}

/* Animation for smooth transitions */
.month-btn {
    transition: all 0.15s ease;
}

.date-picker-container {
    max-height: 400px;
    overflow: auto;
}

/* Modal style when onlyMonth is true */
.month-picker-modal {
    position: fixed;
    top: 50% !important;
    left: 50% !important;
    transform: translate(-50%, -50%);
    width: 520px;
    max-width: 94vw;
}

/* Custom styling for PrimeVue Calendar in green theme */
:deep(.p-datepicker-calendar td.p-datepicker-selected) {
    background: #16a34a !important;
    color: white !important;
    font-weight: 600;
    border-radius: 6px;
    box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.3);
}

:deep(.p-datepicker-calendar td.p-datepicker-selected-range) {
    background: rgba(22, 163, 74, 0.1) !important;
    color: #15803d !important;
    border-radius: 0;
}

:deep(.p-datepicker-calendar td.p-datepicker-selected.p-datepicker-selected-start) {
    background: #16a34a !important;
    color: white !important;
    border-radius: 6px 0 0 6px;
    box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.3);
}

:deep(.p-datepicker-calendar td.p-datepicker-selected.p-datepicker-selected-end) {
    background: #16a34a !important;
    color: white !important;
    border-radius: 0 6px 6px 0;
    box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.3);
}

:deep(.p-datepicker-calendar td.p-datepicker-selected.p-datepicker-selected-start.p-datepicker-selected-end) {
    border-radius: 6px;
}

:deep(.p-datepicker-calendar td:not(.p-datepicker-other-month):hover) {
    background: rgba(22, 163, 74, 0.2) !important;
    color: #15803d !important;
    border-radius: 6px;
    cursor: pointer;
}

:deep(.p-datepicker-calendar td.p-datepicker-today > span) {
    background: rgba(34, 197, 94, 0.2) !important;
    color: #15803d !important;
    font-weight: 600;
    border: 2px solid #22c55e;
    border-radius: 50%;
}

:deep(.p-datepicker .p-datepicker-prev, .p-datepicker .p-datepicker-next) {
    color: #16a34a;
    transition: all 0.2s ease;
}

:deep(.p-datepicker .p-datepicker-prev:hover, .p-datepicker .p-datepicker-next:hover) {
    color: #15803d;
    background: rgba(22, 163, 74, 0.1);
}

/* Dark mode improvements */
@media (prefers-color-scheme: dark) {
    .month-picker-panel {
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    }

    :deep(.dark .p-datepicker-calendar td.p-datepicker-today > span) {
        background: rgba(34, 197, 94, 0.3) !important;
        color: #22c55e !important;
    }
}

/* Responsive improvements */
@media (max-width: 640px) {
    .month-picker-panel {
        position: fixed;
        top: 50% !important;
        left: 50% !important;
        transform: translate(-50%, -50%);
        width: 90vw;
        max-width: 380px;
    }

    .grid-cols-3 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

/* Slightly larger month buttons for modal */
.month-picker-modal .month-btn {
    min-height: 3rem;
    font-size: 0.95rem;
}
</style>
