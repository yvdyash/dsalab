#include <iostream>
#include <vector>

int main() {
    int n;
    if (!(std::cin >> n) || n < 0 || n > 92) return 1;
    std::vector<long long> value(n + 1);
    if (n >= 1) value[1] = 1;
    for (int i = 2; i <= n; ++i) value[i] = value[i - 1] + value[i - 2];
    std::cout << value[n] << '\n';
}
