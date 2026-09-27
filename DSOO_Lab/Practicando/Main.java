public class Main {
    public static void main(String[] args) {
        // Instanciar el gestor que administrará el arreglo
        GestorVehiculos gestor = new GestorVehiculos();

        // Crear algunos objetos de tipo Vehiculo para la prueba
        Vehiculo v1 = new Vehiculo("V4L-123", "Toyota", 18500.50);
        Vehiculo v2 = new Vehiculo("X7B-999", "BMW", 45000.00);
        Vehiculo v3 = new Vehiculo("Z1A-456", "Hyundai", 15200.00);

        // 1. Probar el método para agregar vehículos
        gestor.agregarVehiculo(v1);
        gestor.agregarVehiculo(v2);
        gestor.agregarVehiculo(v3);

        System.out.println("\n------------------------------------------------\n");

        // 2. Probar el método que muestra solo marca y placa
        gestor.mostrarMarcaYPlaca();

        System.out.println("\n------------------------------------------------\n");

        // 3. Probar el método que busca y muestra el vehículo con el precio más alto
        gestor.mostrarVehiculoMasCaro();
    }
}

// Clase 1: Definición del Vehículo
class Vehiculo {
    private String placa;
    private String marca;
    private double precio;

    public Vehiculo(String placa, String marca, double precio) {
        this.placa = placa;
        this.marca = marca;
        this.precio = precio;
    }

    public String getPlaca() {
        return placa;
    }

    public String getMarca() {
        return marca;
    }

    public double getPrecio() {
        return precio;
    }

    public void mostrarDatos() {
        System.out.println("Placa: " + placa + " | Marca: " + marca + " | Precio: S/" + precio);
    }
}

// Clase 2: Gestor con los métodos solicitados
class GestorVehiculos {
    // Arreglo de tipo vehículo de tamaño 10
    private Vehiculo[] arreglo = new Vehiculo[10];
    private int contador = 0;

    // Método 1: Agregar vehículo al arreglo
    public void agregarVehiculo(Vehiculo v) {
        if (contador < arreglo.length) {
            arreglo[contador] = v;
            contador++;
            System.out.println("Vehículo agregado correctamente.");
        } else {
            System.out.println("El arreglo está lleno.");
        }
    }

    // Método 2: Mostrar la marca y placa de todos
    public void mostrarMarcaYPlaca() {
        System.out.println("--- Lista de Vehículos (Marca y Placa) ---");
        for (int i = 0; i < contador; i++) {
            System.out.println("Marca: " + arreglo[i].getMarca() + " | Placa: " + arreglo[i].getPlaca());
        }
    }

    // Método 3: Mostrar los datos del vehículo que tenga el precio más alto
    public void mostrarVehiculoMasCaro() {
        if (contador == 0) {
            System.out.println("No hay vehículos en el arreglo.");
            return;
        }

        Vehiculo masCaro = arreglo[0];
        for (int i = 1; i < contador; i++) {
            if (arreglo[i].getPrecio() > masCaro.getPrecio()) {
                masCaro = arreglo[i];
            }
        }

        System.out.println("--- Vehículo con el precio más alto ---");
        masCaro.mostrarDatos();
    }
}

