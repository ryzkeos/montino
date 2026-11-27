import { useMemo, useRef, useState } from "react";
import { NODE_TYPE_ICON } from "../../config/constants";
import type { StoryNode } from "../../types";
import { Icon } from "../common/Icon";
import { Marquee } from "../common/Marquee";
import { Tag } from "../common/Tag";

interface TreeViewProps {
  root: StoryNode;
  selected_id: string;
  on_select: (id: string) => void;
}

interface FlatItem {
  node: StoryNode;
  level: number;
  parent_id: string | null;
  set_size: number;
  position: number;
}

const flatten = (root: StoryNode, collapsed: Set<string>): FlatItem[] => {
  const result: FlatItem[] = [];
  const visit = (node: StoryNode, level: number, parent_id: string | null, set_size: number, position: number) => {
    result.push({ node, level, parent_id, set_size, position });
    if (collapsed.has(node.id)) return;
    node.children.forEach((child, index) => visit(child, level + 1, node.id, node.children.length, index + 1));
  };
  visit(root, 1, null, 1, 1);
  return result;
};

export const TreeView = ({ root, selected_id, on_select }: TreeViewProps) => {
  const [collapsed, set_collapsed] = useState<Set<string>>(new Set());
  const refs = useRef(new Map<string, HTMLLIElement>());
  const items = useMemo(() => flatten(root, collapsed), [root, collapsed]);
  const focus_id = items.some((item) => item.node.id === selected_id) ? selected_id : root.id;

  const toggle = (id: string) =>
    set_collapsed((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const move_focus = (id: string | undefined) => {
    if (!id) return;
    refs.current.get(id)?.focus();
  };

  const on_key_down = (event: React.KeyboardEvent, index: number) => {
    const item = items[index];
    const has_children = item.node.children.length > 0;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      move_focus(items[index + 1]?.node.id);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move_focus(items[index - 1]?.node.id);
    } else if (event.key === "Home") {
      event.preventDefault();
      move_focus(items[0].node.id);
    } else if (event.key === "End") {
      event.preventDefault();
      move_focus(items[items.length - 1].node.id);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (has_children && collapsed.has(item.node.id)) toggle(item.node.id);
      else if (has_children) move_focus(items[index + 1]?.node.id);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (has_children && !collapsed.has(item.node.id)) toggle(item.node.id);
      else if (item.parent_id) move_focus(item.parent_id);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      on_select(item.node.id);
    }
  };

  return (
    <ul className="tree_view plain_list" role="tree" aria-label="Story Tree">
      {items.map((item, index) => {
        const { node } = item;
        const has_children = node.children.length > 0;
        const is_selected = node.id === selected_id;
        return (
          <li
            key={node.id}
            ref={(element) => {
              if (element) refs.current.set(node.id, element);
              else refs.current.delete(node.id);
            }}
            role="treeitem"
            aria-level={item.level}
            aria-setsize={item.set_size}
            aria-posinset={item.position}
            aria-selected={is_selected}
            aria-expanded={has_children ? !collapsed.has(node.id) : undefined}
            tabIndex={node.id === focus_id ? 0 : -1}
            className={`tree_row${is_selected ? " tree_row_selected" : ""}`}
            style={{ paddingInlineStart: `calc(var(--space_2) + ${item.level - 1} * var(--tree_indent))` }}
            onClick={() => on_select(node.id)}
            onKeyDown={(event) => on_key_down(event, index)}
          >
            <span
              className={`tree_row_toggle${has_children ? "" : " tree_row_toggle_empty"}`}
              aria-hidden="true"
              onClick={(event) => {
                event.stopPropagation();
                if (has_children) toggle(node.id);
              }}
            >
              {has_children ? <Icon name={collapsed.has(node.id) ? "chevron_right" : "chevron_down"} size={16} /> : null}
            </span>
            <span className={`tree_row_icon tree_row_icon_${node.type}`}><Icon name={NODE_TYPE_ICON[node.type]} size={18} /></span>
            <span className="tree_row_title"><Marquee text={node.title} /></span>
            <Tag value={node.tag} compact />
          </li>
        );
      })}
    </ul>
  );
};
