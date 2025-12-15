export type QUERY_CONDITION_OPERATOR = "AND" | "OR";
export type QUERY_CONDITION_COMPARATOR =
  | "="
  | "!="
  | ">"
  | ">="
  | "<"
  | "<="
  | "IS NULL"
  | "IS NOT NULL"
  | "IN"
  | "NOT IN"
  | "LIKE";

export interface QueryCondition {
  table: string;
  column: string;
  columnType: string;
  comparator: string;
  value: string | string[];
}

export interface VolunteerQuery {
  conditions: QueryCondition[];
  leftBrackets: number[];
  rightBrackets: number[];
  operators: string[];
}

export interface VolunteerQueryRecord {
  id?: number;
  query_title: string;
  query_display: string;
  query: VolunteerQuery;
}

export interface QueryData {
  query_title?: string;
  query: {
    conditions: QueryCondition[];
    leftBrackets: number[];
    rightBrackets: number[];
    operators: string[];
  };
  query_display?: string;
}

export interface TableDefinitions {
  [key: string]: {
    display: string;
    columns: {
      [key: string]: {
        type: string;
        display: string;
      };
    };
  };
}
