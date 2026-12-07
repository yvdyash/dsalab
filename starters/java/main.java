import java.util.*;

public class Main {
    static final boolean DIRECTED = {{DIRECTED}};
    static final boolean WEIGHTED = {{WEIGHTED}};
    static final int BASE = {{BASE}};
    static final int INF = Integer.MAX_VALUE;

    record Edge(int from, int to, int weight, int id) {}

    static class Graph {
        final int n;
        final List<List<Edge>> adj = new ArrayList<>();
        final List<Edge> edges = new ArrayList<>();
        Graph(int n) {
            this.n = n;
            for (int v = 0; v < BASE + n; v++) adj.add(new ArrayList<>());
        }
    }

{{SOLUTION}}

    // Playground helpers
    static void trace(String kind, int node, String message) {
        trace(kind, node, message, -1);
    }

    static void trace(String kind, int node, String message, int edge) {
        String escaped = message.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n");
        String edgeField = edge < 0 ? "" : ",\"edge\":" + edge;
        System.out.println("@trace {\"kind\":\"" + kind + "\",\"node\":" + node
            + edgeField + ",\"message\":\"" + escaped + "\"}");
    }

    static void printValues(String label, List<Integer> values) {
        StringBuilder line = new StringBuilder(label).append(':');
        for (int v : values) line.append(' ').append(v);
        System.out.println(line);
    }

{{REPORT}}

    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int n = input.nextInt(), m = input.nextInt();
        Graph g = new Graph(n);
        for (int id = 0; id < m; id++) {
            int from = input.nextInt(), to = input.nextInt();
            int weight = WEIGHTED ? input.nextInt() : 1;
            Edge e = new Edge(from, to, weight, id);
            g.edges.add(e);
            g.adj.get(from).add(e);
            if (!DIRECTED && from != to)
                g.adj.get(to).add(new Edge(to, from, weight, id));
        }
        int source = input.hasNextInt() ? input.nextInt() : BASE;
        int target = input.hasNextInt() ? input.nextInt() : -1;
        solve(g, source, target);
    }
}
