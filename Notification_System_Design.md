# Notification System Design - Stage 1

## Approach and Solution
The problem requires building a "Priority Inbox" displaying the top $n$ (defaulting to 10) most important unread notifications. Priority is calculated using a compound ruleset:
1. **Weight Category:** `placement` > `result` > `event`
2. **Recency:** Newer notifications break ties within the same weight class.

The JavaScript runtime implementation parses incoming notifications via an API, assigns numerical scales to the string types (`placement = 3`, `result = 2`, `event = 1`), and runs an optimized comparison algorithm to isolate the highest priority elements.

## Efficient Streaming Strategy
Since notifications continuously stream into the system, sorting the global array repeatedly becomes highly inefficient ($O(N \log N)$ complexity). To maintain the top 10 efficiently in production:

* **Bounded Min-Heap Structure:** We can process the streaming elements using a Min-Heap capped at a size of $k$ (where $k = 10$). 
* For every incoming notification, we compare it with the root element of the heap (the minimum item in our top 10 selection).
* If the new notification has a higher priority than the root element, we drop the root element and insert the new notification ($O(\log k)$ time complexity).
* This keeps the runtime memory space constrained to exactly $k$ items while scaling linearly ($O(N)$ overall processing time) for incoming streams.
