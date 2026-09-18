public class Actividad3 {
    public static void main(String[] args) {
        Soldado[] ejercito1 = inicializarEjercito();
        Soldado[] ejercito2 = inicializarEjercito();

        System.out.println("--- Ejército 1 ---");
        mostrarEjercito(ejercito1);
        
        System.out.println("\n--- Ejército 2 ---");
        mostrarEjercito(ejercito2);

        mostrarGanador(ejercito1, ejercito2);
    }

    public static Soldado[] inicializarEjercito() {
        int cantidad = (int)(Math.random() * 5) + 1;
        Soldado[] ejercito = new Soldado[cantidad];
        
        for (int i = 0; i < ejercito.length; i++) {
            ejercito[i] = new Soldado();
            ejercito[i].setNombre("Soldado" + i);
            ejercito[i].setNivelVida((int)(Math.random() * 5) + 1);
        }
        return ejercito;
    }

    public static void mostrarEjercito(Soldado[] ejercito) {
        for (Soldado s : ejercito) {
            System.out.println("Nombre: " + s.getNombre());
        }
    }

    public static void mostrarGanador(Soldado[] e1, Soldado[] e2) {
        System.out.println("\nResultado de la batalla:");
        if (e1.length > e2.length) {
            System.out.println("¡El Ejército 1 gana por superioridad numérica (" + e1.length + " soldados)!");
        } else if (e2.length > e1.length) {
            System.out.println("¡El Ejército 2 gana por superioridad numérica (" + e2.length + " soldados)!");
        } else {
            System.out.println("¡Es un empate! Ambos ejércitos tienen " + e1.length + " soldados.");
        }
    }
}