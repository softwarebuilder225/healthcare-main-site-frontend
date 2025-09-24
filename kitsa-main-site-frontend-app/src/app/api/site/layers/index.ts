import * as Yup from "yup";
import apiClient from "../../client";

// Type definitions for the layers API
export interface L3Level {
  l3_id?: string | null;
  l3_name?: string | null;
  l3_v_value?: string | null;
  l3_v_label?: string | null;
}

export interface L2Level {
  layer_id?: number;
  l2_id?: string | null;
  l2_name?: string | null;
  l2_v_value?: string | null;
  l2_v_label?: string | null;
  l3_levels?: L3Level[] | null;
}

export interface L1Level {
  layer_id?: number;
  l1_id?: string | null;
  l1_name?: string | null;
  l1_v_value?: string | null;
  l1_v_label?: string | null;
  l2_levels?: L2Level[] | null;
}

export interface LayerInfo {
  layer_table_name: string;
  name: string;
  is_public: boolean;
  l1_levels?: L1Level[] | null;
}

export interface LayersHierarchyData {
  layers: LayerInfo[];
  total_count: number;
}

export interface LayersHierarchyResponse {
  status: string;
  message: string;
  data: LayersHierarchyData | null;
}

export interface GetLayersListData {
  active_org_id?: number | null;
}

// Validation schema for the layers list request
const GetLayersListSchema = Yup.object().shape({
  active_org_id: Yup.number().nullable().optional(),
});

// GET Layers List - Retrieve hierarchical list of map layers based on user access permissions
export const getLayersList = async (data: GetLayersListData = {}): Promise<LayersHierarchyResponse> => {
  try {
    await GetLayersListSchema.validate(data);

    // Build query parameters
    const params: Record<string, string | number> = {};

    // Add active_org_id if provided
    if (data.active_org_id !== undefined && data.active_org_id !== null) {
      params.active_org_id = data.active_org_id;
    }

    const response = await apiClient.get("/layers/map/list", {
      params,
    });

    if (response.status === 200) {
      const responseData = response.data;

      // Apply any data transformation if needed
      if (responseData.data && responseData.data.layers) {
        responseData.data.layers = responseData.data.layers.map((layer: LayerInfo) => ({
          ...layer,
          // Add any additional formatting or computed fields here if needed
          // For example, you could add a formatted display name:
          // displayName: `${layer.name} (${layer.is_public ? 'Public' : 'Private'})`,
        }));
      }

      return responseData;
    } else {
      throw new Error(response.data.error || "Failed to fetch layers list data");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching layers list");
    }
  }
};