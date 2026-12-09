import { SearchButton } from "@solid-ashlar/ui/components/search-button"

export default function SearchButtonNoShortcut() {
  return <SearchButton label="Find a customer" shortcut={null} />
}
