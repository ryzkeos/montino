import { NODE_TYPE_ICON, NODE_TYPE_LABEL } from "../../config/constants";
import type { TraversalItem } from "../../types";
import { Icon } from "../common/Icon";
import { Marquee } from "../common/Marquee";

interface TraversalListProps {
  items: TraversalItem[];
  selected_id: string;
  on_select: (id: string) => void;
}

export const TraversalList = ({ items, selected_id, on_select }: TraversalListProps) => (
  <ol className="traversal_list plain_list">
    {items.map((item, index) => (
      <li key={item.id}>
        <button
          type="button"
          className={`traversal_row${item.id === selected_id ? " traversal_row_selected" : ""}`}
          aria-current={item.id === selected_id ? "true" : undefined}
          onClick={() => on_select(item.id)}
        >
          <span className="traversal_row_index">{index + 1}</span>
          <Icon name={NODE_TYPE_ICON[item.type]} size={18} />
          <span className="traversal_row_title"><Marquee text={item.title} /></span>
          <span className="traversal_row_level">Level {item.depth + 1}</span>
          <span className="visually_hidden">{NODE_TYPE_LABEL[item.type]}</span>
        </button>
      </li>
    ))}
  </ol>
);
