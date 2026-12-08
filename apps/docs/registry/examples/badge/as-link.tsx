import { TagIcon } from "@solid-ashlar/ui/icons"
import { Badge } from "@solid-ashlar/ui/components/badge"

const tags = ["design", "accessibility", "motion"]

export default function BadgeAsLink() {
  return (
    <div class="flex flex-wrap items-center justify-center gap-2">
      {tags.map((tag) => (
        <Badge as="a" href={`#${tag}`}>
          <TagIcon />
          {tag}
        </Badge>
      ))}
    </div>
  );
}
