#include <bits/stdc++.h>
using namespace std;

// Returns the inverse in [0, m), or -1 if it does not exist.
long long inverseEuclid(long long a, long long m) {
    a = (a % m + m) % m;
    long long r = m, nextR = a, t = 0, nextT = 1;
    while (nextR != 0) {
        long long q = r / nextR;
        tie(r, nextR) = make_pair(nextR, r % nextR);
        tie(t, nextT) = make_pair(nextT, t - q * nextT);
    }
    return r == 1 ? (t % m + m) % m : -1;
}

long long powerMod(long long base, long long exponent, long long m) {
    long long result = 1;
    while (exponent > 0) {
        if (exponent % 2) result = result * base % m;
        base = base * base % m;
        exponent /= 2;
    }
    return result;
}

bool isPrime(long long m) {
    for (long long d = 2; d * d <= m; ++d)
        if (m % d == 0) return false;
    return m >= 2;
}

int main() {
    long long a, m, numerator;
    if (!(cin >> a >> m >> numerator) || m < 2 || m > 1000000007) return 1;
    a = (a % m + m) % m;
    long long inverse = inverseEuclid(a, m);
    cout << "Euclid: ";
    if (inverse == -1) cout << "no inverse\n";
    else cout << inverse << '\n';

    cout << "Fermat: ";
    if (isPrime(m) && a != 0) cout << powerMod(a, m - 2, m) << '\n';
    else cout << "requires a prime modulus and a nonzero residue\n";

    if (inverse != -1)
        cout << "Modular quotient: " << (numerator % m + m) % m * inverse % m << '\n';
}
