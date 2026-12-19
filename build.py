"""Build a static event explorer using only the filtered catalog."""
import csv
import json
from datetime import datetime
from pathlib import Path

root = Path(__file__).parent
with (root / 'datasets/ner_landslides_filtered.csv').open(encoding='utf-8-sig') as f:
    events = []
    for row in csv.DictReader(f):
        date = datetime.strptime(row['event_date'].split()[0], '%m/%d/%Y')
        events.append([date.date().isoformat(), row['ner_state'], row['event_title'],
                       row['landslide_trigger'].replace('_', ' ')])
events.sort(reverse=True)
(root / 'docs/events.js').write_text('const events = ' + json.dumps(events) + ';\n')
print(len(events), 'events from', events[-1][0], 'through', events[0][0])
