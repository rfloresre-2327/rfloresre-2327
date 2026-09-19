import java.util.Random;

public class VideoJuego2 {
    public static void main(String[] args) {
        Random rand = new Random();
        int n = rand.nextInt(10) + 1; // 1 a 10 soldados
        Soldado[][] tablero = new Soldado[10][10];
        Soldado[] ejercito = new Soldado[n];

        for (int i = 0; i < n; i++) {
            int hp = rand.nextInt(5) + 1; // Vida de 1 a 5
            int f, c;
            // Verificar que no se repitan las posiciones
            do {
                f = rand.nextInt(10);
                c = rand.nextInt(10);
            } while (tablero[f][c] != null);
            
            Soldado s = new Soldado("Soldado" + i, hp, f, c);
            tablero[f][c] = s;
            ejercito[i] = s;
        }

        // Mostrar tablero
        System.out.println("=== Tablero ===");
        for (int i = 0; i < 10; i++) {
            for (int j = 0; j < 10; j++) {
                if (tablero[i][j] != null) {
                    System.out.print("|S|");
                } else {
                    System.out.print("|_|");
                }
            }
            System.out.println();
        }

        // Estadísticas
        Soldado mayorHp = ejercito[0];
        int sumaHp = 0;
        System.out.println("\n=== Soldados Creados (Orden de Creación) ===");
        for (Soldado s : ejercito) {
            System.out.println(s);
            sumaHp += s.getNivelVida();
            if (s.getNivelVida() > mayorHp.getNivelVida()) {
                mayorHp = s;
            }
        }
        
        System.out.println("\nEstadísticas del Ejército:");
        System.out.println("- Soldado con mayor vida: " + mayorHp);
        System.out.println("- Promedio de vida: " + (double) sumaHp / n);
        System.out.println("- Vida total del ejército: " + sumaHp);

        // Ranking (Burbuja) de mayor a menor
        Soldado[] rankingBurbuja = ejercito.clone();
        for (int i = 0; i < rankingBurbuja.length - 1; i++) {
            for (int j = 0; j < rankingBurbuja.length - 1 - i; j++) {
                if (rankingBurbuja[j].getNivelVida() < rankingBurbuja[j + 1].getNivelVida()) {
                    Soldado temp = rankingBurbuja[j];
                    rankingBurbuja[j] = rankingBurbuja[j + 1];
                    rankingBurbuja[j + 1] = temp;
                }
            }
        }
        System.out.println("\n=== Ranking de poder (Burbuja) ===");
        for (Soldado s : rankingBurbuja) System.out.println(s);

        // Ranking (Selección) de mayor a menor
        Soldado[] rankingSeleccion = ejercito.clone();
        for (int i = 0; i < rankingSeleccion.length - 1; i++) {
            int maxIdx = i;
            for (int j = i + 1; j < rankingSeleccion.length; j++) {
                if (rankingSeleccion[j].getNivelVida() > rankingSeleccion[maxIdx].getNivelVida()) {
                    maxIdx = j;
                }
            }
            Soldado temp = rankingSeleccion[maxIdx];
            rankingSeleccion[maxIdx] = rankingSeleccion[i];
            rankingSeleccion[i] = temp;
        }
        System.out.println("\n=== Ranking de poder (Selección) ===");
        for (Soldado s : rankingSeleccion) System.out.println(s);
    }
}