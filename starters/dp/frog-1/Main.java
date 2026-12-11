import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int n = input.nextInt();
        if (n < 2 || n > 100000) throw new IllegalArgumentException("n must be 2–100,000");
        long[] height = new long[n];
        long[] cost = new long[n];
        for (int i = 0; i < n; i++) height[i] = input.nextLong();
        for (int i = 1; i < n; i++) {
            cost[i] = cost[i - 1] + Math.abs(height[i] - height[i - 1]);
            if (i >= 2) {
                long two = cost[i - 2] + Math.abs(height[i] - height[i - 2]);
                cost[i] = Math.min(cost[i], two);
            }
        }
        System.out.println(cost[n - 1]);
    }
}
