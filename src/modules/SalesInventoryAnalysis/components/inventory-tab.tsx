import { useAnalysisFilters, useInventory } from '../hooks/use-analysis';
import { AnalysisScroll } from './analysis-scroll';
import { InventoryView } from './inventory-view';
import { QuerySection } from './query-section';

/** Stock against the run rate: status cards, stock health and variety per branch, and each brand group. */
export function InventoryTab() {
  // The thresholds behind the status cards. Without them the cards show only the counts.
  const rules = useAnalysisFilters().data?.moh;

  return (
    <AnalysisScroll>
      <QuerySection query={useInventory()} subject="inventory">
        {(data) => <InventoryView data={data} rules={rules} />}
      </QuerySection>
    </AnalysisScroll>
  );
}
