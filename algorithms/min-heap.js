// Entries compare first by tentative distance, then by vertex label.
function compare(a, b) {
  return a.d - b.d || a.v - b.v;
}
export class MinHeap {
  entries = [];
  push(entry) {
    const items = this.entries;
    let index = items.push(entry) - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (compare(items[parent], entry) <= 0) break;
      items[index] = items[parent];
      index = parent;
    }
    items[index] = entry;
  }
  take() {
    const items = this.entries;
    const first = items[0],
      last = items.pop();
    if (items.length) {
      let index = 0;
      while (index * 2 + 1 < items.length) {
        let child = index * 2 + 1;
        if (
          child + 1 < items.length &&
          compare(items[child + 1], items[child]) < 0
        )
          child++;
        if (compare(last, items[child]) <= 0) break;
        items[index] = items[child];
        index = child;
      }
      items[index] = last;
    }
    return first;
  }
}
