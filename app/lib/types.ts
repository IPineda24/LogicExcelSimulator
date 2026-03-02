export type BlockType = 'fx' | 'range' | 'criteria' | 'operator' | 'logical' | 'value';
export type Category = 'SUMIFS' | 'AVERAGEIFS' | 'COUNTIFS' | 'IF' | 'MIXED';
export type Difficulty = 1 | 2 | 3;

export interface Block {
    text: string;
    type: BlockType;
    hint?: string;
}

export interface FeedbackRule {
    condition: ( sel: string[] ) => boolean;
    message: string;
    severity: 'error' | 'warning';
}

export interface Challenge {
    id: string;
    category: Category;
    difficulty: Difficulty;
    cell: string;
    sheet: string;
    scenario: string;
    solution: string[];
    blocks: Block[];
    feedbackRules: FeedbackRule[];
    successMessage: string;
}