import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int n = input.nextInt();
        if (n < 0 || n > 20) throw new IllegalArgumentException("n must be 0–20");
        long answer = 1;
        for (int i = 1; i <= n; i++) answer *= i;
        System.out.println(answer);
    }
}
