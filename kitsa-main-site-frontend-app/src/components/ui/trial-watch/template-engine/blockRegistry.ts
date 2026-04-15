import type { PostBlockType } from "@/types/post-template";

import { TagChipsForm, TagChipsDisplay } from "./blocks/TagChipsBlock";
import { HeadingForm, HeadingDisplay } from "./blocks/HeadingBlock";
import { SubheadingForm, SubheadingDisplay } from "./blocks/SubheadingBlock";
import { LabeledTextForm, LabeledTextDisplay } from "./blocks/LabeledTextBlock";
import { RichTextForm, RichTextDisplay } from "./blocks/RichTextBlock";
import { StatGridForm, StatGridDisplay } from "./blocks/StatGridBlock";
import { ChipGroupForm, ChipGroupDisplay } from "./blocks/ChipGroupBlock";
import { MetricRowForm, MetricRowDisplay } from "./blocks/MetricRowBlock";
import { DataBoxesForm, DataBoxesDisplay } from "./blocks/DataBoxesBlock";
import { CalloutForm, CalloutDisplay } from "./blocks/CalloutBlock";
import { CtaButtonForm, CtaButtonDisplay } from "./blocks/CtaButtonBlock";
import { CtaSectionForm, CtaSectionDisplay } from "./blocks/CtaSectionBlock";
import { DividerForm, DividerDisplay } from "./blocks/DividerBlock";
import { AuthorLineForm, AuthorLineDisplay } from "./blocks/AuthorLineBlock";

export interface BlockEntry {
  FormComponent: React.ComponentType<any>;
  DisplayComponent: React.ComponentType<any>;
}

export const blockRegistry: Record<PostBlockType, BlockEntry> = {
  tag_chips: { FormComponent: TagChipsForm, DisplayComponent: TagChipsDisplay },
  heading: { FormComponent: HeadingForm, DisplayComponent: HeadingDisplay },
  subheading: { FormComponent: SubheadingForm, DisplayComponent: SubheadingDisplay },
  labeled_text: { FormComponent: LabeledTextForm, DisplayComponent: LabeledTextDisplay },
  rich_text: { FormComponent: RichTextForm, DisplayComponent: RichTextDisplay },
  stat_grid: { FormComponent: StatGridForm, DisplayComponent: StatGridDisplay },
  chip_group: { FormComponent: ChipGroupForm, DisplayComponent: ChipGroupDisplay },
  metric_row: { FormComponent: MetricRowForm, DisplayComponent: MetricRowDisplay },
  data_boxes: { FormComponent: DataBoxesForm, DisplayComponent: DataBoxesDisplay },
  callout: { FormComponent: CalloutForm, DisplayComponent: CalloutDisplay },
  cta_button: { FormComponent: CtaButtonForm, DisplayComponent: CtaButtonDisplay },
  cta_section: { FormComponent: CtaSectionForm, DisplayComponent: CtaSectionDisplay },
  divider: { FormComponent: DividerForm, DisplayComponent: DividerDisplay },
  author_line: { FormComponent: AuthorLineForm, DisplayComponent: AuthorLineDisplay },
};
