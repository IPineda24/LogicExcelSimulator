import { Block, Challenge, FeedbackRule } from './types';

// ─────────────────────────────────────────────
// SHARED DISTRACTOR POOLS
// ─────────────────────────────────────────────
const FX_DISTRACTORS: Record<string, Block[]> = {
    SUMIFS: [
        { text: 'SUMIF', type: 'fx', hint: 'Solo permite UN criterio. Aquí hay DOS.' },
        { text: 'COUNTIFS', type: 'fx', hint: 'Cuenta filas, no suma valores.' },
        { text: 'AVERAGEIFS', type: 'fx', hint: 'Calcula el promedio, no la suma.' },
    ],
    AVERAGEIFS: [
        { text: 'AVERAGEIF', type: 'fx', hint: 'Solo permite UN criterio.' },
        { text: 'SUMIFS', type: 'fx', hint: 'Suma, no calcula el promedio.' },
        { text: 'COUNTIFS', type: 'fx', hint: 'Cuenta filas, no promedia.' },
    ],
    COUNTIFS: [
        { text: 'COUNTIF', type: 'fx', hint: 'Solo permite UN criterio.' },
        { text: 'SUMIFS', type: 'fx', hint: 'Suma valores, no cuenta filas.' },
        { text: 'COUNTA', type: 'fx', hint: 'Cuenta todas las celdas no vacías, sin criterio.' },
    ],
    IF: [
        { text: 'IFS', type: 'fx', hint: 'Para múltiples condiciones encadenadas, no una sola.' },
        { text: 'SWITCH', type: 'fx', hint: 'Compara un valor contra múltiples opciones.' },
        { text: 'AND', type: 'fx', hint: 'Devuelve TRUE/FALSE, no un texto personalizado.' },
    ],
    MIXED: [
        { text: 'SUMIFS', type: 'fx' },
        { text: 'COUNTIFS', type: 'fx' },
        { text: 'AVERAGEIFS', type: 'fx' },
        { text: 'VLOOKUP', type: 'fx' },
        { text: 'MINIFS', type: 'fx' },
        { text: 'MAXIFS', type: 'fx' },
    ],
};

const OPERATORS: Block[] = [
    { text: '(', type: 'operator' },
    { text: ')', type: 'operator' },
    { text: ',', type: 'operator' },
];

// ─────────────────────────────────────────────
// FACTORY: SUMIFS / AVERAGEIFS (same structure)
// ─────────────────────────────────────────────
function makeRangeFirst( params: {
    id: string;
    category: 'SUMIFS' | 'AVERAGEIFS';
    difficulty: 1 | 2 | 3;
    cell: string;
    sheet: string;
    scenario: string;
    mainRange: string;
    cr1: string; c1: string;
    cr2: string; c2: string;
    extraRanges?: string[];
    extraCriteria?: string[];
} ): Challenge {
    const { id, category, difficulty, cell, sheet, scenario, mainRange, cr1, c1, cr2, c2 } = params;

    const solution = [category, '(', mainRange, ',', cr1, ',', c1, ',', cr2, ',', c2, ')'];

    const correctBlocks: Block[] = [
        { text: category, type: 'fx' },
        { text: mainRange, type: 'range' },
        { text: cr1, type: 'range' },
        { text: c1, type: 'criteria' },
        { text: cr2, type: 'range' },
        { text: c2, type: 'criteria' },
    ];

    const distractorBlocks: Block[] = [
        ...FX_DISTRACTORS[category],
        ...( params.extraRanges ?? [] ).map( r => ( { text: r, type: 'range' as const } ) ),
        ...( params.extraCriteria ?? [] ).map( c => ( { text: c, type: 'criteria' as const } ) ),
    ];

    const feedbackRules: FeedbackRule[] = [
        {
            condition: sel => sel.includes( category === 'SUMIFS' ? 'SUMIF' : 'AVERAGEIF' ) &&
                !sel.includes( category ),
            message: `❌ Usaste ${category === 'SUMIFS' ? 'SUMIF' : 'AVERAGEIF'} (1 criterio), pero el enunciado tiene DOS condiciones. Necesitas ${category}.`,
            severity: 'error',
        },
        {
            condition: sel => sel.includes( 'COUNTIFS' ),
            message: `❌ El enunciado pide ${category === 'SUMIFS' ? 'una SUMA' : 'un PROMEDIO'}, no un conteo de filas.`,
            severity: 'error',
        },
        {
            condition: sel => sel[0] === category && sel[2] !== mainRange,
            message: `⚠️ En ${category}, el primer argumento después del "(" debe ser el rango a ${category === 'SUMIFS' ? 'SUMAR' : 'PROMEDIAR'} → "${mainRange}"`,
            severity: 'warning',
        },
        {
            condition: sel => sel[0] === category && sel[2] === mainRange && sel[4] !== cr1,
            message: `⚠️ El segundo argumento debe ser el primer rango de criterio → "${cr1}"`,
            severity: 'warning',
        },
    ];

    return {
        id, category, difficulty, cell, sheet, scenario, solution,
        blocks: [...OPERATORS, ...correctBlocks, ...distractorBlocks],
        feedbackRules,
        successMessage: `✅ ¡Perfecto! ${category}(${mainRange}, ${cr1}, "${c1}", ${cr2}, "${c2}") suma solo los registros que cumplen AMBAS condiciones.`,
    };
}

// ─────────────────────────────────────────────
// FACTORY: COUNTIFS (no leading range)
// ─────────────────────────────────────────────
function makeCountIFs( params: {
    id: string;
    difficulty: 1 | 2 | 3;
    cell: string;
    sheet: string;
    scenario: string;
    cr1: string; c1: string;
    cr2: string; c2: string;
    extraRanges?: string[];
    extraCriteria?: string[];
} ): Challenge {
    const { id, difficulty, cell, sheet, scenario, cr1, c1, cr2, c2 } = params;

    const solution = ['COUNTIFS', '(', cr1, ',', c1, ',', cr2, ',', c2, ')'];

    const correctBlocks: Block[] = [
        { text: 'COUNTIFS', type: 'fx' },
        { text: cr1, type: 'range' },
        { text: c1, type: 'criteria' },
        { text: cr2, type: 'range' },
        { text: c2, type: 'criteria' },
    ];

    const distractorBlocks: Block[] = [
        ...FX_DISTRACTORS.COUNTIFS,
        ...( params.extraRanges ?? [] ).map( r => ( { text: r, type: 'range' as const } ) ),
        ...( params.extraCriteria ?? [] ).map( c => ( { text: c, type: 'criteria' as const } ) ),
    ];

    const feedbackRules: FeedbackRule[] = [
        {
            condition: sel => sel.includes( 'COUNTIF' ) && !sel.includes( 'COUNTIFS' ),
            message: `❌ COUNTIF solo acepta UN criterio. Aquí tienes DOS condiciones → usa COUNTIFS.`,
            severity: 'error',
        },
        {
            condition: sel => sel.includes( 'SUMIFS' ),
            message: `❌ El enunciado pide CONTAR filas, no sumar valores numéricos.`,
            severity: 'error',
        },
        {
            condition: sel => sel[0] === 'COUNTIFS' && sel[2] !== cr1,
            message: `⚠️ En COUNTIFS no hay rango de suma. El primer argumento es directamente el rango de criterio → "${cr1}"`,
            severity: 'warning',
        },
    ];

    return {
        id, category: 'COUNTIFS', difficulty, cell, sheet, scenario, solution,
        blocks: [...OPERATORS, ...correctBlocks, ...distractorBlocks],
        feedbackRules,
        successMessage: `✅ ¡Correcto! COUNTIFS cuenta las filas donde ${cr1}="${c1}" Y ${cr2}="${c2}" simultáneamente.`,
    };
}

// ─────────────────────────────────────────────
// THE 30 CHALLENGES
// ─────────────────────────────────────────────
export const challenges: Challenge[] = [

    // ══════════════════════════════════════
    // GROUP 1 · SUMIFS (6 questions)
    // ══════════════════════════════════════

    makeRangeFirst( {
        id: 'S1',
        category: 'SUMIFS', difficulty: 1,
        cell: 'J5', sheet: 'Sales_Data',
        scenario: `On the "Sales_Data" worksheet, in cell J5, enter a formula that returns the total "Revenue" for "Region" marked as "North" and "Product_Type" as "Software".`,
        mainRange: 'Revenue', cr1: 'Region', c1: 'North', cr2: 'Product_Type', c2: 'Software',
        extraRanges: ['Product_Type', 'Units'],
        extraCriteria: ['South', 'Hardware'],
    } ),

    makeRangeFirst( {
        id: 'S2',
        category: 'SUMIFS', difficulty: 1,
        cell: 'G2', sheet: 'Payroll',
        scenario: `On the "Payroll" sheet, in cell G2, create a formula to calculate the total "Bonus" for employees in the "Marketing" department with a "Grade" of "Senior".`,
        mainRange: 'Bonus', cr1: 'Department', c1: 'Marketing', cr2: 'Grade', c2: 'Senior',
        extraRanges: ['Salary', 'Years'],
        extraCriteria: ['Sales', 'Junior'],
    } ),

    makeRangeFirst( {
        id: 'S3',
        category: 'SUMIFS', difficulty: 2,
        cell: 'E10', sheet: 'Warehouse',
        scenario: `In the "Warehouse" worksheet, cell E10, insert a formula to sum the "Unit_Weight" for items where "Category" is "Metal" and "Stored_In" is "Section_B".`,
        mainRange: 'Unit_Weight', cr1: 'Category', c1: 'Metal', cr2: 'Stored_In', c2: 'Section_B',
        extraRanges: ['Unit_Price', 'Quantity'],
        extraCriteria: ['Plastic', 'Section_A'],
    } ),

    makeRangeFirst( {
        id: 'S4',
        category: 'SUMIFS', difficulty: 2,
        cell: 'K4', sheet: 'Construction',
        scenario: `On the "Construction" sheet, in cell K4, enter a formula to find the total "Budget" for projects in "City" "London" that have a "Status" of "Active".`,
        mainRange: 'Budget', cr1: 'City', c1: 'London', cr2: 'Status', c2: 'Active',
        extraRanges: ['Duration', 'Cost'],
        extraCriteria: ['Manchester', 'Completed'],
    } ),

    makeRangeFirst( {
        id: 'S5',
        category: 'SUMIFS', difficulty: 2,
        cell: 'M1', sheet: 'Shipping',
        scenario: `In the "Shipping" worksheet, cell M1, calculate the total "Freight_Cost" for "Carrier" "Express_Global" where the "Priority" is set to "High".`,
        mainRange: 'Freight_Cost', cr1: 'Carrier', c1: 'Express_Global', cr2: 'Priority', c2: 'High',
        extraRanges: ['Delivery_Days', 'Weight'],
        extraCriteria: ['Standard_Mail', 'Low'],
    } ),

    makeRangeFirst( {
        id: 'S6',
        category: 'SUMIFS', difficulty: 1,
        cell: 'H8', sheet: 'Farm_Produce',
        scenario: `On the "Farm_Produce" sheet, in cell H8, enter a formula to sum "Kilograms" for "Crop" "Organic_Corn" that are "Certified" as "Yes".`,
        mainRange: 'Kilograms', cr1: 'Crop', c1: 'Organic_Corn', cr2: 'Certified', c2: 'Yes',
        extraRanges: ['Price_Per_Kg', 'Batch'],
        extraCriteria: ['Wheat', 'No'],
    } ),

    // ══════════════════════════════════════
    // GROUP 2 · AVERAGEIFS (6 questions)
    // ══════════════════════════════════════

    makeRangeFirst( {
        id: 'A1',
        category: 'AVERAGEIFS', difficulty: 1,
        cell: 'F3', sheet: 'Student_Grades',
        scenario: `On the "Student_Grades" worksheet, in cell F3, enter a formula that returns the average "Final_Score" for students in "Class" "Class_A" who have "Attendance" status "Regular".`,
        mainRange: 'Final_Score', cr1: 'Class', c1: 'Class_A', cr2: 'Attendance', c2: 'Regular',
        extraRanges: ['Midterm_Score', 'Assignments'],
        extraCriteria: ['Class_B', 'Irregular'],
    } ),

    makeRangeFirst( {
        id: 'A2',
        category: 'AVERAGEIFS', difficulty: 2,
        cell: 'D12', sheet: 'Real_Estate',
        scenario: `In the "Real_Estate" sheet, cell D12, calculate the average "Price_Per_SqFt" for properties in "District" "Downtown" with "Bedrooms" equal to "Three".`,
        mainRange: 'Price_Per_SqFt', cr1: 'District', c1: 'Downtown', cr2: 'Bedrooms', c2: 'Three',
        extraRanges: ['Total_Price', 'Floor_Area'],
        extraCriteria: ['Suburb', 'Two'],
    } ),

    makeRangeFirst( {
        id: 'A3',
        category: 'AVERAGEIFS', difficulty: 2,
        cell: 'B20', sheet: 'Server_Logs',
        scenario: `On the "Server_Logs" worksheet, in cell B20, find the average "Response_Time" for "Server_ID" "SRV-05" when "Status" is "Online".`,
        mainRange: 'Response_Time', cr1: 'Server_ID', c1: 'SRV-05', cr2: 'Status', c2: 'Online',
        extraRanges: ['CPU_Load', 'Memory_Usage'],
        extraCriteria: ['SRV-01', 'Offline'],
    } ),

    makeRangeFirst( {
        id: 'A4',
        category: 'AVERAGEIFS', difficulty: 2,
        cell: 'G5', sheet: 'Vehicle_Fleet',
        scenario: `In the "Vehicle_Fleet" sheet, cell G5, enter a formula for the average "Fuel_Consumption" for "Model" "Truck_X" where "Load_Type" is "Heavy".`,
        mainRange: 'Fuel_Consumption', cr1: 'Model', c1: 'Truck_X', cr2: 'Load_Type', c2: 'Heavy',
        extraRanges: ['Mileage', 'Maintenance_Cost'],
        extraCriteria: ['Van_Y', 'Light'],
    } ),

    makeRangeFirst( {
        id: 'A5',
        category: 'AVERAGEIFS', difficulty: 3,
        cell: 'L9', sheet: 'Customer_Service',
        scenario: `On the "Customer_Service" worksheet, cell L9, calculate the average "Wait_Time" for "Agent_Level" "Tier_2" during the "Shift" "Night".`,
        mainRange: 'Wait_Time', cr1: 'Agent_Level', c1: 'Tier_2', cr2: 'Shift', c2: 'Night',
        extraRanges: ['Handle_Time', 'Calls_Per_Hour'],
        extraCriteria: ['Tier_1', 'Morning'],
    } ),

    makeRangeFirst( {
        id: 'A6',
        category: 'AVERAGEIFS', difficulty: 3,
        cell: 'I2', sheet: 'Movie_Database',
        scenario: `In the "Movie_Database" sheet, cell I2, find the average "Box_Office" for "Genre" "Sci-Fi" with "Rating" "PG-13".`,
        mainRange: 'Box_Office', cr1: 'Genre', c1: 'Sci-Fi', cr2: 'Rating', c2: 'PG-13',
        extraRanges: ['Budget', 'Runtime'],
        extraCriteria: ['Action', 'R'],
    } ),

    // ══════════════════════════════════════
    // GROUP 3 · COUNTIFS (6 questions)
    // ══════════════════════════════════════

    makeCountIFs( {
        id: 'C1',
        difficulty: 1,
        cell: 'C4', sheet: 'Event_Planning',
        scenario: `On the "Event_Planning" worksheet, in cell C4, enter a formula to count how many "Guests" are from "Company" "TechCorp" and requested "Meal" "Vegetarian".`,
        cr1: 'Company', c1: 'TechCorp', cr2: 'Meal', c2: 'Vegetarian',
        extraRanges: ['Budget', 'Seats'],
        extraCriteria: ['StartupX', 'Vegan'],
    } ),

    makeCountIFs( {
        id: 'C2',
        difficulty: 2,
        cell: 'E15', sheet: 'HR_Portal',
        scenario: `In the "HR_Portal" sheet, cell E15, count the number of "Applicants" with a "Degree" of "Master" and "Status" equal to "Shortlisted".`,
        cr1: 'Degree', c1: 'Master', cr2: 'Status', c2: 'Shortlisted',
        extraRanges: ['Experience_Years', 'Salary_Expectation'],
        extraCriteria: ['Bachelor', 'Rejected'],
    } ),

    makeCountIFs( {
        id: 'C3',
        difficulty: 2,
        cell: 'A30', sheet: 'Inventory_Control',
        scenario: `On the "Inventory_Control" worksheet, cell A30, count how many "Tools" have a "Condition" of "Refurbished" and "Location" in "Aisle_4".`,
        cr1: 'Condition', c1: 'Refurbished', cr2: 'Location', c2: 'Aisle_4',
        extraRanges: ['Unit_Cost', 'Quantity'],
        extraCriteria: ['New', 'Aisle_1'],
    } ),

    makeCountIFs( {
        id: 'C4',
        difficulty: 2,
        cell: 'H1', sheet: 'Fitness_Tracker',
        scenario: `In the "Fitness_Tracker" sheet, cell H1, count the number of "Workouts" where "Type" is "Cardio" and "Intensity" is "High".`,
        cr1: 'Type', c1: 'Cardio', cr2: 'Intensity', c2: 'High',
        extraRanges: ['Duration_Min', 'Calories_Burned'],
        extraCriteria: ['Strength', 'Low'],
    } ),

    makeCountIFs( {
        id: 'C5',
        difficulty: 1,
        cell: 'G7', sheet: 'Library_System',
        scenario: `On the "Library_System" worksheet, cell G7, count how many "Books" are in "Language" "French" and have a "Status" of "Available".`,
        cr1: 'Language', c1: 'French', cr2: 'Status', c2: 'Available',
        extraRanges: ['Pages', 'Year_Published'],
        extraCriteria: ['Spanish', 'Borrowed'],
    } ),

    makeCountIFs( {
        id: 'C6',
        difficulty: 3,
        cell: 'J10', sheet: 'Hospital_Records',
        scenario: `In the "Hospital_Records" sheet, cell J10, count the number of "Patients" in "Ward" "Ward_C" who were "Admitted_Day" on "Monday".`,
        cr1: 'Ward', c1: 'Ward_C', cr2: 'Admitted_Day', c2: 'Monday',
        extraRanges: ['Age', 'Diagnosis'],
        extraCriteria: ['Ward_A', 'Friday'],
    } ),

    // ══════════════════════════════════════
    // GROUP 4 · IF (4 questions)
    // ══════════════════════════════════════

    {
        id: 'IF1',
        category: 'IF', difficulty: 1,
        cell: 'F2', sheet: 'Order_List',
        scenario: `On the "Order_List" worksheet, in cell F2, enter a formula that displays "Reorder" if "Stock_Level" is less than 50, otherwise display "Stable".`,
        solution: ['IF', '(', 'Stock_Level<50', ',', '"Reorder"', ',', '"Stable"', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'IF', type: 'fx' },
            { text: 'IFS', type: 'fx', hint: 'Para múltiples condiciones encadenadas.' },
            { text: 'SWITCH', type: 'fx', hint: 'Compara un valor contra múltiples constantes.' },
            { text: 'AND', type: 'fx', hint: 'Devuelve TRUE/FALSE, no un texto.' },
            { text: 'Stock_Level<50', type: 'logical' },
            { text: 'Stock_Level>50', type: 'logical', hint: 'Condición invertida: esto sería TRUE cuando hay MUCHO stock.' },
            { text: 'Stock_Level=50', type: 'logical', hint: 'Solo sería TRUE exactamente en 50, no "menos de 50".' },
            { text: '"Reorder"', type: 'value' },
            { text: '"Stable"', type: 'value' },
            { text: '"Low"', type: 'value', hint: 'No coincide con el texto pedido en el enunciado.' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'Stock_Level>50' ),
                message: '⚠️ Condición invertida: "<50" significa MENOS de 50. ">" sería lo contrario.',
                severity: 'warning',
            },
            {
                condition: sel => sel[0] === 'IF' && sel[4] === '"Stable"' && sel[6] === '"Reorder"',
                message: '⚠️ Los valores están al revés. Si la condición es TRUE (hay poco stock), debe aparecer "Reorder", no "Stable".',
                severity: 'warning',
            },
        ],
        successMessage: '✅ ¡Exacto! IF(prueba_lógica, valor_si_verdadero, valor_si_falso) → cuando Stock_Level<50 es TRUE, muestra "Reorder".',
    },

    {
        id: 'IF2',
        category: 'IF', difficulty: 1,
        cell: 'M5', sheet: 'Exam_Results',
        scenario: `In the "Exam_Results" sheet, cell M5, create a formula that returns "Pass" if "Grade" is 70 or higher, and "Fail" if it is lower.`,
        solution: ['IF', '(', 'Grade>=70', ',', '"Pass"', ',', '"Fail"', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'IF', type: 'fx' },
            { text: 'IFS', type: 'fx', hint: 'Para múltiples condiciones.' },
            { text: 'Grade>=70', type: 'logical' },
            { text: 'Grade>70', type: 'logical', hint: '"Mayor estricto" excluye el 70 exacto. El enunciado dice "70 o mayor" → usa ">=".' },
            { text: 'Grade<70', type: 'logical', hint: 'Condición invertida: sería TRUE cuando el alumno reprueba.' },
            { text: '"Pass"', type: 'value' },
            { text: '"Fail"', type: 'value' },
            { text: '"Approved"', type: 'value', hint: 'El enunciado pide "Pass", no "Approved".' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'Grade>70' ),
                message: '⚠️ ">" excluye el 70. "70 or higher" → necesitas ">=" para incluir exactamente 70.',
                severity: 'warning',
            },
            {
                condition: sel => sel[0] === 'IF' && sel[4] === '"Fail"' && sel[6] === '"Pass"',
                message: '⚠️ Los valores están invertidos. Si la nota ES suficiente (TRUE), debe aparecer "Pass" primero.',
                severity: 'warning',
            },
        ],
        successMessage: '✅ ¡Perfecto! Grade>=70 incluye el 70 exacto. TRUE → "Pass", FALSE → "Fail".',
    },

    {
        id: 'IF3',
        category: 'IF', difficulty: 2,
        cell: 'D3', sheet: 'Quality_Check',
        scenario: `On the "Quality_Check" worksheet, cell D3, enter a formula that returns "Reject" if "Defects" are greater than 0, otherwise "Approve".`,
        solution: ['IF', '(', 'Defects>0', ',', '"Reject"', ',', '"Approve"', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'IF', type: 'fx' },
            { text: 'IFS', type: 'fx', hint: 'Para múltiples niveles de condición.' },
            { text: 'Defects>0', type: 'logical' },
            { text: 'Defects=0', type: 'logical', hint: 'Esto es TRUE cuando NO hay defectos, al revés de lo que necesitas.' },
            { text: 'Defects<0', type: 'logical', hint: 'Los defectos no pueden ser negativos. Condición inválida.' },
            { text: '"Reject"', type: 'value' },
            { text: '"Approve"', type: 'value' },
            { text: '"Review"', type: 'value', hint: 'No coincide con el texto pedido.' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'Defects=0' ),
                message: '⚠️ "Defects=0" es TRUE cuando no hay defectos (el producto está OK). La condición quedaría al revés.',
                severity: 'warning',
            },
        ],
        successMessage: '✅ Si Defects>0 es TRUE (hay defectos) → "Reject". Si es FALSE (sin defectos) → "Approve".',
    },

    {
        id: 'IF4',
        category: 'IF', difficulty: 2,
        cell: 'B12', sheet: 'Subscription',
        scenario: `In the "Subscription" sheet, cell B12, return "Discount" if "Years_Member" is 3 or more, otherwise return "Full_Price".`,
        solution: ['IF', '(', 'Years_Member>=3', ',', '"Discount"', ',', '"Full_Price"', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'IF', type: 'fx' },
            { text: 'IFS', type: 'fx', hint: 'Para múltiples tramos de descuento, no uno solo.' },
            { text: 'Years_Member>=3', type: 'logical' },
            { text: 'Years_Member>3', type: 'logical', hint: '"3 o más" incluye el 3 → necesitas ">=", no ">".' },
            { text: 'Years_Member<=3', type: 'logical', hint: '"Menor o igual a 3" daría descuento a casi todos, incluyendo año 1 y 2.' },
            { text: '"Discount"', type: 'value' },
            { text: '"Full_Price"', type: 'value' },
            { text: '"Premium"', type: 'value', hint: 'No coincide con el texto del enunciado.' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'Years_Member>3' ),
                message: '⚠️ "3 or more" incluye el 3. Con ">" excluirías a quien lleva exactamente 3 años. Usa ">=".',
                severity: 'warning',
            },
        ],
        successMessage: '✅ Years_Member>=3 cubre 3, 4, 5... años. TRUE → "Discount", FALSE → "Full_Price".',
    },

    // ══════════════════════════════════════
    // GROUP 5 · MIXED (8 questions)
    // ══════════════════════════════════════

    // VLOOKUP
    {
        id: 'M1',
        category: 'MIXED', difficulty: 2,
        cell: 'E4', sheet: 'Price_List',
        scenario: `On the "Price_List" worksheet, in cell E4, use a formula to find the "Price" of the "Product_ID" located in cell D4 from the "Catalog" table. Use an exact match.`,
        solution: ['VLOOKUP', '(', 'D4', ',', 'Catalog', ',', '2', ',', 'FALSE', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'VLOOKUP', type: 'fx' },
            { text: 'HLOOKUP', type: 'fx', hint: 'Busca en filas horizontales, no en columnas.' },
            { text: 'SUMIFS', type: 'fx', hint: 'Suma valores, no extrae un dato puntual.' },
            { text: 'COUNTIFS', type: 'fx', hint: 'Cuenta filas, no busca un valor.' },
            { text: 'D4', type: 'range' },
            { text: 'E4', type: 'range', hint: 'E4 es la celda de destino (donde escribes la fórmula), no el valor de búsqueda.' },
            { text: 'Catalog', type: 'range' },
            { text: '2', type: 'value' },
            { text: '1', type: 'value', hint: 'La columna 1 devolvería el propio Product_ID, no el precio.' },
            { text: 'FALSE', type: 'value' },
            { text: 'TRUE', type: 'value', hint: 'TRUE permite coincidencia aproximada. Para IDs exactos siempre usa FALSE.' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'TRUE' ) && !sel.includes( 'FALSE' ),
                message: '⚠️ TRUE (coincidencia aproximada) puede devolver resultados incorrectos con códigos de producto. Usa FALSE para exacto.',
                severity: 'warning',
            },
            {
                condition: sel => sel.includes( '1' ) && !sel.includes( '2' ),
                message: '⚠️ Col_index 1 devuelve la misma columna de búsqueda (Product_ID). El precio está en la columna 2.',
                severity: 'warning',
            },
        ],
        successMessage: '✅ VLOOKUP(D4, Catalog, 2, FALSE): busca D4 en la columna 1 de Catalog y devuelve el valor de la columna 2 (Price).',
    },

    // MINIFS
    {
        id: 'M2',
        category: 'MIXED', difficulty: 3,
        cell: 'G1', sheet: 'Weather_Station',
        scenario: `In the "Weather_Station" sheet, cell G1, enter a formula that returns the minimum "Temperature" recorded in "Month" "January" for "Station" "North_Pole".`,
        solution: ['MINIFS', '(', 'Temperature', ',', 'Month', ',', 'January', ',', 'Station', ',', 'North_Pole', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'MINIFS', type: 'fx' },
            { text: 'MIN', type: 'fx', hint: 'MIN no admite criterios de filtro.' },
            { text: 'MAXIFS', type: 'fx', hint: 'MAXIFS devuelve el MÁXIMO, no el mínimo.' },
            { text: 'AVERAGEIFS', type: 'fx', hint: 'Calcula el promedio, no el mínimo.' },
            { text: 'Temperature', type: 'range' },
            { text: 'Month', type: 'range' },
            { text: 'January', type: 'criteria' },
            { text: 'Station', type: 'range' },
            { text: 'North_Pole', type: 'criteria' },
            { text: 'South_Pole', type: 'criteria', hint: 'El enunciado especifica North_Pole.' },
            { text: 'February', type: 'criteria', hint: 'El enunciado especifica January.' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'MAXIFS' ),
                message: '❌ El enunciado pide el MÍNIMO (minimum). MAXIFS devolvería el valor más alto.',
                severity: 'error',
            },
            {
                condition: sel => sel.includes( 'MIN' ) && !sel.includes( 'MINIFS' ),
                message: '❌ MIN() no acepta criterios. Para filtrar por condiciones necesitas MINIFS.',
                severity: 'error',
            },
        ],
        successMessage: '✅ MINIFS(rango_min, rango_criterio1, criterio1, ...) → devuelve el menor valor que cumple TODAS las condiciones.',
    },

    // MAXIFS
    {
        id: 'M3',
        category: 'MIXED', difficulty: 3,
        cell: 'K2', sheet: 'Athletics',
        scenario: `On the "Athletics" worksheet, cell K2, find the maximum "Sprint_Time" for "Category" "Under_18" in "Gender" "Female".`,
        solution: ['MAXIFS', '(', 'Sprint_Time', ',', 'Category', ',', 'Under_18', ',', 'Gender', ',', 'Female', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'MAXIFS', type: 'fx' },
            { text: 'MAX', type: 'fx', hint: 'MAX no admite criterios de filtro.' },
            { text: 'MINIFS', type: 'fx', hint: 'MINIFS devuelve el MÍNIMO, no el máximo.' },
            { text: 'SUMIFS', type: 'fx', hint: 'Suma valores, no encuentra el máximo.' },
            { text: 'Sprint_Time', type: 'range' },
            { text: 'Category', type: 'range' },
            { text: 'Under_18', type: 'criteria' },
            { text: 'Gender', type: 'range' },
            { text: 'Female', type: 'criteria' },
            { text: 'Male', type: 'criteria', hint: 'El enunciado especifica Female.' },
            { text: 'Under_21', type: 'criteria', hint: 'El enunciado especifica Under_18.' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'MINIFS' ),
                message: '❌ El enunciado pide el MÁXIMO (maximum). MINIFS devolvería el tiempo más corto.',
                severity: 'error',
            },
        ],
        successMessage: '✅ MAXIFS(rango_max, criterios...) encuentra el Sprint_Time más alto que cumple ambas condiciones.',
    },

    // SUMIFS with wildcard
    makeRangeFirst( {
        id: 'M4',
        category: 'SUMIFS', difficulty: 3,
        cell: 'C10', sheet: 'Project_Tracking',
        scenario: `On the "Project_Tracking" worksheet, cell C10, sum the "Labor_Hours" for tasks where "Task_Name" contains "Design" and "Lead" is "Miller".`,
        mainRange: 'Labor_Hours', cr1: 'Task_Name', c1: '*Design*', cr2: 'Lead', c2: 'Miller',
        extraRanges: ['Budget', 'Duration'],
        extraCriteria: ['Design', 'Johnson'],
    } ),

    // AVERAGEIFS
    makeRangeFirst( {
        id: 'M5',
        category: 'AVERAGEIFS', difficulty: 3,
        cell: 'L5', sheet: 'Financials',
        scenario: `In the "Financials" sheet, cell L5, calculate the average "Interest_Rate" for "Loan_Type" "Mortgage" with "Currency" "USD".`,
        mainRange: 'Interest_Rate', cr1: 'Loan_Type', c1: 'Mortgage', cr2: 'Currency', c2: 'USD',
        extraRanges: ['Loan_Amount', 'Duration_Years'],
        extraCriteria: ['Personal', 'EUR'],
    } ),

    // COUNTIFS
    makeCountIFs( {
        id: 'M6',
        difficulty: 2,
        cell: 'B1', sheet: 'App_Store',
        scenario: `On the "App_Store" worksheet, cell B1, count how many apps are "Price_Model" "Free" and had a "Stars" rating of "5".`,
        cr1: 'Price_Model', c1: 'Free', cr2: 'Stars', c2: '5',
        extraRanges: ['Downloads', 'Category'],
        extraCriteria: ['Paid', '4'],
    } ),

    // SUMIFS
    makeRangeFirst( {
        id: 'M7',
        category: 'SUMIFS', difficulty: 2,
        cell: 'F3', sheet: 'Travel_Agency',
        scenario: `In the "Travel_Agency" sheet, cell F3, return the total "Booking_Value" for "Destination" "Tokyo" where "Insurance" was "Purchased".`,
        mainRange: 'Booking_Value', cr1: 'Destination', c1: 'Tokyo', cr2: 'Insurance', c2: 'Purchased',
        extraRanges: ['Travelers', 'Commission'],
        extraCriteria: ['Paris', 'Declined'],
    } ),

    // VLOOKUP
    {
        id: 'M8',
        category: 'MIXED', difficulty: 2,
        cell: 'H9', sheet: 'Retail_Store',
        scenario: `In the "Retail_Store" sheet, cell H9, use a formula to look up the "Supplier_Name" for the "Batch_Number" in cell G9 from the "Logistics" range. Use exact match.`,
        solution: ['VLOOKUP', '(', 'G9', ',', 'Logistics', ',', '2', ',', 'FALSE', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'VLOOKUP', type: 'fx' },
            { text: 'HLOOKUP', type: 'fx', hint: 'Busca horizontalmente en filas.' },
            { text: 'INDEX', type: 'fx', hint: 'INDEX requiere combinarse con MATCH. Más potente pero diferente estructura.' },
            { text: 'SUMIFS', type: 'fx', hint: 'Suma valores, no busca un texto.' },
            { text: 'G9', type: 'range' },
            { text: 'H9', type: 'range', hint: 'H9 es la celda destino, no el valor a buscar.' },
            { text: 'Logistics', type: 'range' },
            { text: '2', type: 'value' },
            { text: '1', type: 'value', hint: 'Col 1 devolvería Batch_Number de vuelta, no el Supplier_Name.' },
            { text: 'FALSE', type: 'value' },
            { text: 'TRUE', type: 'value', hint: 'TRUE puede devolver resultados incorrectos para códigos no ordenados.' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'TRUE' ) && !sel.includes( 'FALSE' ),
                message: '⚠️ Usa FALSE para coincidencia exacta. Los números de lote no están ordenados numéricamente.',
                severity: 'warning',
            },
        ],
        successMessage: '✅ VLOOKUP(G9, Logistics, 2, FALSE): busca el Batch_Number en col 1 y devuelve el Supplier_Name de col 2.',
    },
    // ══════════════════════════════════════
    // GROUP 1B · SUMIF (single criterion)
    // ══════════════════════════════════════

    {
        id: 'SI1',
        category: 'SUMIFS', difficulty: 1,
        cell: 'D5', sheet: 'Sales_Report',
        scenario: `On the "Sales_Report" worksheet, in cell D5, enter a formula that returns the total "Revenue" where "Region" is "West".`,
        solution: ['SUMIF', '(', 'Region', ',', '"West"', ',', 'Revenue', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'SUMIF', type: 'fx' },
            { text: 'SUMIFS', type: 'fx', hint: 'SUMIFS es para MÚLTIPLES criterios. Aquí solo hay UNO → usa SUMIF.' },
            { text: 'COUNTIF', type: 'fx', hint: 'Cuenta filas, no suma valores.' },
            { text: 'SUM', type: 'fx', hint: 'SUM no acepta criterios de filtro.' },
            { text: 'Region', type: 'range' },
            { text: 'Revenue', type: 'range' },
            { text: 'Units', type: 'range', hint: 'El enunciado pide sumar "Revenue", no "Units".' },
            { text: '"West"', type: 'criteria' },
            { text: '"East"', type: 'criteria', hint: 'El enunciado especifica "West".' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'SUMIFS' ) && !sel.includes( 'SUMIF' ),
                message: '⚠️ Solo hay UN criterio aquí. SUMIF es suficiente: SUMIF(rango_criterio, criterio, rango_suma).',
                severity: 'warning',
            },
            {
                condition: sel => sel[0] === 'SUMIF' && sel[2] === 'Revenue',
                message: '⚠️ En SUMIF el orden es: primero el rango del criterio (Region), luego el criterio ("West"), luego el rango a sumar (Revenue).',
                severity: 'warning',
            },
        ],
        successMessage: '✅ SUMIF(Region, "West", Revenue): filtra las filas donde Region="West" y suma el Revenue correspondiente.',
    },

    {
        id: 'SI2',
        category: 'SUMIFS', difficulty: 1,
        cell: 'F7', sheet: 'Expenses',
        scenario: `On the "Expenses" worksheet, in cell F7, calculate the total "Amount" for all entries where "Category" is "Travel".`,
        solution: ['SUMIF', '(', 'Category', ',', '"Travel"', ',', 'Amount', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'SUMIF', type: 'fx' },
            { text: 'SUMIFS', type: 'fx', hint: 'Para UN solo criterio, SUMIF es la función correcta.' },
            { text: 'AVERAGEIF', type: 'fx', hint: 'Calcula el promedio, no la suma.' },
            { text: 'COUNTIF', type: 'fx', hint: 'Cuenta registros, no suma valores.' },
            { text: 'Category', type: 'range' },
            { text: 'Amount', type: 'range' },
            { text: 'Department', type: 'range', hint: 'El criterio está en "Category", no en "Department".' },
            { text: '"Travel"', type: 'criteria' },
            { text: '"Office"', type: 'criteria', hint: 'El enunciado especifica "Travel".' },
        ],
        feedbackRules: [
            {
                condition: sel => sel[0] === 'SUMIF' && sel[2] === 'Amount',
                message: '⚠️ Recuerda: SUMIF(rango_criterio, criterio, rango_suma). El rango del criterio va primero.',
                severity: 'warning',
            },
        ],
        successMessage: '✅ SUMIF(Category, "Travel", Amount): suma todos los montos cuya categoría sea "Travel".',
    },

    {
        id: 'SI3',
        category: 'SUMIFS', difficulty: 2,
        cell: 'H3', sheet: 'Donations',
        scenario: `In the "Donations" worksheet, cell H3, sum the "Donation_Amount" for all donors whose "Country" is "Canada".`,
        solution: ['SUMIF', '(', 'Country', ',', '"Canada"', ',', 'Donation_Amount', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'SUMIF', type: 'fx' },
            { text: 'SUMIFS', type: 'fx', hint: 'Solo hay UN criterio. SUMIF es más apropiado.' },
            { text: 'SUM', type: 'fx', hint: 'SUM no filtra por criterio.' },
            { text: 'COUNTIF', type: 'fx', hint: 'Cuenta donantes, no suma montos.' },
            { text: 'Country', type: 'range' },
            { text: 'Donation_Amount', type: 'range' },
            { text: 'Donor_ID', type: 'range', hint: 'El criterio está en "Country".' },
            { text: '"Canada"', type: 'criteria' },
            { text: '"Mexico"', type: 'criteria', hint: 'El enunciado especifica "Canada".' },
        ],
        feedbackRules: [
            {
                condition: sel => sel[0] === 'SUMIF' && sel[2] === 'Donation_Amount',
                message: '⚠️ El primer argumento de SUMIF es el rango donde se evalúa el criterio → "Country".',
                severity: 'warning',
            },
        ],
        successMessage: '✅ SUMIF(Country, "Canada", Donation_Amount): suma las donaciones de todos los donantes de Canadá.',
    },

    // ══════════════════════════════════════
    // GROUP 2B · AVERAGEIF (single criterion)
    // ══════════════════════════════════════

    {
        id: 'AI1',
        category: 'AVERAGEIFS', difficulty: 1,
        cell: 'G4', sheet: 'Employee_Survey',
        scenario: `On the "Employee_Survey" worksheet, in cell G4, calculate the average "Satisfaction_Score" for employees in the "IT" department.`,
        solution: ['AVERAGEIF', '(', 'Department', ',', '"IT"', ',', 'Satisfaction_Score', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'AVERAGEIF', type: 'fx' },
            { text: 'AVERAGEIFS', type: 'fx', hint: 'AVERAGEIFS es para MÚLTIPLES criterios. Aquí solo hay UNO → usa AVERAGEIF.' },
            { text: 'SUMIF', type: 'fx', hint: 'Suma valores, no calcula el promedio.' },
            { text: 'AVERAGE', type: 'fx', hint: 'AVERAGE no acepta criterios de filtro.' },
            { text: 'Department', type: 'range' },
            { text: 'Satisfaction_Score', type: 'range' },
            { text: 'Years_Service', type: 'range', hint: 'El criterio está en "Department".' },
            { text: '"IT"', type: 'criteria' },
            { text: '"HR"', type: 'criteria', hint: 'El enunciado especifica el departamento "IT".' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'AVERAGEIFS' ) && !sel.includes( 'AVERAGEIF' ),
                message: '⚠️ Solo hay UN criterio. AVERAGEIF(rango_criterio, criterio, rango_promedio) es suficiente.',
                severity: 'warning',
            },
            {
                condition: sel => sel[0] === 'AVERAGEIF' && sel[2] === 'Satisfaction_Score',
                message: '⚠️ En AVERAGEIF el orden es: rango_criterio, criterio, rango_a_promediar. "Department" va primero.',
                severity: 'warning',
            },
        ],
        successMessage: '✅ AVERAGEIF(Department, "IT", Satisfaction_Score): promedia los scores solo del depto. IT.',
    },

    {
        id: 'AI2',
        category: 'AVERAGEIFS', difficulty: 1,
        cell: 'C9', sheet: 'Products',
        scenario: `In the "Products" worksheet, cell C9, find the average "Unit_Price" for all items where "Category" is "Electronics".`,
        solution: ['AVERAGEIF', '(', 'Category', ',', '"Electronics"', ',', 'Unit_Price', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'AVERAGEIF', type: 'fx' },
            { text: 'AVERAGEIFS', type: 'fx', hint: 'Solo necesitas UN criterio aquí.' },
            { text: 'SUMIF', type: 'fx', hint: 'Suma, no promedia.' },
            { text: 'COUNTIF', type: 'fx', hint: 'Cuenta productos, no promedia precios.' },
            { text: 'Category', type: 'range' },
            { text: 'Unit_Price', type: 'range' },
            { text: 'Stock_Level', type: 'range', hint: 'Quieres promediar "Unit_Price", no "Stock_Level".' },
            { text: '"Electronics"', type: 'criteria' },
            { text: '"Clothing"', type: 'criteria', hint: 'El enunciado especifica "Electronics".' },
        ],
        feedbackRules: [
            {
                condition: sel => sel[0] === 'AVERAGEIF' && sel[2] === 'Unit_Price',
                message: '⚠️ Recuerda: AVERAGEIF(rango_criterio, criterio, rango_promedio). El rango del criterio va primero.',
                severity: 'warning',
            },
        ],
        successMessage: '✅ AVERAGEIF(Category, "Electronics", Unit_Price): promedia el precio unitario solo de la categoría Electronics.',
    },

    {
        id: 'AI3',
        category: 'AVERAGEIFS', difficulty: 2,
        cell: 'J6', sheet: 'Delivery_Log',
        scenario: `On the "Delivery_Log" worksheet, cell J6, calculate the average "Delivery_Days" for all shipments handled by "Carrier" "FastTrack".`,
        solution: ['AVERAGEIF', '(', 'Carrier', ',', '"FastTrack"', ',', 'Delivery_Days', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'AVERAGEIF', type: 'fx' },
            { text: 'AVERAGEIFS', type: 'fx', hint: 'Un solo criterio → AVERAGEIF es la opción correcta.' },
            { text: 'MINIFS', type: 'fx', hint: 'Devuelve el mínimo, no el promedio.' },
            { text: 'SUMIF', type: 'fx', hint: 'Suma días, no calcula el promedio.' },
            { text: 'Carrier', type: 'range' },
            { text: 'Delivery_Days', type: 'range' },
            { text: 'Weight_Kg', type: 'range', hint: 'El criterio está en "Carrier", no en "Weight_Kg".' },
            { text: '"FastTrack"', type: 'criteria' },
            { text: '"Standard"', type: 'criteria', hint: 'El enunciado especifica el carrier "FastTrack".' },
        ],
        feedbackRules: [
            {
                condition: sel => sel[0] === 'AVERAGEIF' && sel[2] === 'Delivery_Days',
                message: '⚠️ El primer argumento es el rango donde se evalúa el criterio → "Carrier".',
                severity: 'warning',
            },
        ],
        successMessage: '✅ AVERAGEIF(Carrier, "FastTrack", Delivery_Days): promedia los días de entrega solo para el carrier FastTrack.',
    },

    // ══════════════════════════════════════
    // GROUP 5B · MIXED EXTENDED
    // ══════════════════════════════════════

    // SUMIF (single criterion) in MIXED
    {
        id: 'MX1',
        category: 'MIXED', difficulty: 1,
        cell: 'E6', sheet: 'Retail_Sales',
        scenario: `On the "Retail_Sales" worksheet, cell E6, sum the "Sales_Amount" for all transactions where "Store" is "Downtown".`,
        solution: ['SUMIF', '(', 'Store', ',', '"Downtown"', ',', 'Sales_Amount', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'SUMIF', type: 'fx' },
            { text: 'SUMIFS', type: 'fx', hint: 'SUMIFS requiere al menos DOS criterios. Aquí solo hay uno.' },
            { text: 'AVERAGEIF', type: 'fx', hint: 'Promedia, no suma.' },
            { text: 'COUNTIF', type: 'fx', hint: 'Cuenta transacciones, no suma montos.' },
            { text: 'Store', type: 'range' },
            { text: 'Sales_Amount', type: 'range' },
            { text: 'Product_ID', type: 'range', hint: 'El criterio está en "Store".' },
            { text: '"Downtown"', type: 'criteria' },
            { text: '"Uptown"', type: 'criteria', hint: 'El enunciado especifica "Downtown".' },
        ],
        feedbackRules: [
            {
                condition: sel => sel[0] === 'SUMIF' && sel[2] === 'Sales_Amount',
                message: '⚠️ En SUMIF el orden es: rango_criterio, criterio, rango_suma. "Store" debe ir primero.',
                severity: 'warning',
            },
        ],
        successMessage: '✅ SUMIF(Store, "Downtown", Sales_Amount): suma ventas solo de la tienda Downtown.',
    },

    // SUMIFS (two criteria) in MIXED
    makeRangeFirst( {
        id: 'MX2',
        category: 'SUMIFS', difficulty: 2,
        cell: 'N3', sheet: 'Logistics',
        scenario: `On the "Logistics" worksheet, cell N3, calculate the total "Shipment_Weight" for packages with "Origin" "Berlin" and "Class" "Express".`,
        mainRange: 'Shipment_Weight', cr1: 'Origin', c1: 'Berlin', cr2: 'Class', c2: 'Express',
        extraRanges: ['Cost', 'Distance_Km'],
        extraCriteria: ['Paris', 'Standard'],
    } ),

    // AVERAGEIF (single criterion) in MIXED
    {
        id: 'MX3',
        category: 'MIXED', difficulty: 1,
        cell: 'D8', sheet: 'Hotel_Reviews',
        scenario: `In the "Hotel_Reviews" worksheet, cell D8, calculate the average "Rating" for hotels in "City" "Rome".`,
        solution: ['AVERAGEIF', '(', 'City', ',', '"Rome"', ',', 'Rating', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'AVERAGEIF', type: 'fx' },
            { text: 'AVERAGEIFS', type: 'fx', hint: 'Solo hay UN criterio aquí.' },
            { text: 'SUMIF', type: 'fx', hint: 'Suma ratings, no calcula el promedio.' },
            { text: 'AVERAGE', type: 'fx', hint: 'AVERAGE no acepta criterios.' },
            { text: 'City', type: 'range' },
            { text: 'Rating', type: 'range' },
            { text: 'Stars', type: 'range', hint: 'El criterio está en "City", no en "Stars".' },
            { text: '"Rome"', type: 'criteria' },
            { text: '"Milan"', type: 'criteria', hint: 'El enunciado especifica "Rome".' },
        ],
        feedbackRules: [
            {
                condition: sel => sel[0] === 'AVERAGEIF' && sel[2] === 'Rating',
                message: '⚠️ Recuerda: AVERAGEIF(rango_criterio, criterio, rango_promedio). "City" va como primer argumento.',
                severity: 'warning',
            },
        ],
        successMessage: '✅ AVERAGEIF(City, "Rome", Rating): calcula el rating promedio solo para hoteles en Roma.',
    },

    // AVERAGEIFS (two criteria) in MIXED
    makeRangeFirst( {
        id: 'MX4',
        category: 'AVERAGEIFS', difficulty: 2,
        cell: 'Q7', sheet: 'Clinical_Trials',
        scenario: `On the "Clinical_Trials" worksheet, cell Q7, find the average "Recovery_Days" for patients in "Group" "Control" with "Age_Band" "Adult".`,
        mainRange: 'Recovery_Days', cr1: 'Group', c1: 'Control', cr2: 'Age_Band', c2: 'Adult',
        extraRanges: ['Dosage_Mg', 'Follow_Up_Weeks'],
        extraCriteria: ['Treatment', 'Senior'],
    } ),

    // FILTER
    {
        id: 'MX5',
        category: 'MIXED', difficulty: 3,
        cell: 'B2', sheet: 'Employee_Directory',
        scenario: `On the "Employee_Directory" worksheet, starting in cell B2, use a formula to return all rows from the "Emp_Table" range where the "Department" column equals "Finance".`,
        solution: ['FILTER', '(', 'Emp_Table', ',', 'Department="Finance"', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'FILTER', type: 'fx' },
            { text: 'VLOOKUP', type: 'fx', hint: 'VLOOKUP devuelve UN valor. FILTER devuelve múltiples filas.' },
            { text: 'SUMIFS', type: 'fx', hint: 'SUMIFS suma valores, no extrae filas completas.' },
            { text: 'IF', type: 'fx', hint: 'IF evalúa una condición pero no devuelve rangos de filas.' },
            { text: 'Emp_Table', type: 'range' },
            { text: 'Department', type: 'range', hint: 'Department va dentro de la condición, no como argumento separado.' },
            { text: 'Salary', type: 'range', hint: 'El enunciado filtra por "Department", no por "Salary".' },
            { text: 'Department="Finance"', type: 'logical' },
            { text: 'Department="HR"', type: 'logical', hint: 'El enunciado especifica "Finance".' },
            { text: 'Department<>"Finance"', type: 'logical', hint: '<> significa "diferente de". El enunciado quiere exactamente "Finance".' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'VLOOKUP' ),
                message: '❌ VLOOKUP solo devuelve un valor de una fila. FILTER devuelve todas las filas que coinciden.',
                severity: 'error',
            },
            {
                condition: sel => sel[0] === 'FILTER' && sel.includes( 'Department<>"Finance"' ),
                message: '⚠️ "<>" significa distinto. Eso devolvería todos los empleados EXCEPTO Finance.',
                severity: 'warning',
            },
            {
                condition: sel => sel[0] === 'FILTER' && sel[2] !== 'Emp_Table',
                message: '⚠️ El primer argumento de FILTER es el array a devolver → "Emp_Table".',
                severity: 'warning',
            },
        ],
        successMessage: '✅ FILTER(Emp_Table, Department="Finance"): devuelve todas las filas donde el departamento es Finance.',
    },

    {
        id: 'MX6',
        category: 'MIXED', difficulty: 3,
        cell: 'A5', sheet: 'Product_Catalog',
        scenario: `In the "Product_Catalog" worksheet, starting in cell A5, use a formula to return all rows from "Products_Range" where the "Stock" column is greater than 0.`,
        solution: ['FILTER', '(', 'Products_Range', ',', 'Stock>0', ')'],
        blocks: [
            ...OPERATORS,
            { text: 'FILTER', type: 'fx' },
            { text: 'IF', type: 'fx', hint: 'IF no devuelve múltiples filas de un rango.' },
            { text: 'COUNTIF', type: 'fx', hint: 'COUNTIF cuenta filas, no las extrae.' },
            { text: 'VLOOKUP', type: 'fx', hint: 'VLOOKUP devuelve UN único valor.' },
            { text: 'Products_Range', type: 'range' },
            { text: 'Stock', type: 'range', hint: 'Stock va dentro de la condición lógica.' },
            { text: 'Price', type: 'range', hint: 'El enunciado filtra por "Stock", no por "Price".' },
            { text: 'Stock>0', type: 'logical' },
            { text: 'Stock=0', type: 'logical', hint: 'Esto devolvería los productos SIN stock (agotados).' },
            { text: 'Stock<0', type: 'logical', hint: 'El stock no puede ser negativo. Condición inválida.' },
        ],
        feedbackRules: [
            {
                condition: sel => sel.includes( 'Stock=0' ),
                message: '⚠️ Stock=0 filtraría los productos AGOTADOS. El enunciado quiere los que SÍ tienen stock (>0).',
                severity: 'warning',
            },
            {
                condition: sel => sel[0] === 'FILTER' && sel[2] !== 'Products_Range',
                message: '⚠️ El primer argumento de FILTER es el rango a devolver → "Products_Range".',
                severity: 'warning',
            },
        ],
        successMessage: '✅ FILTER(Products_Range, Stock>0): devuelve solo los productos que tienen existencias disponibles.',
    },
];