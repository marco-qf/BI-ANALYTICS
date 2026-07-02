export interface Transaccion {
  fechaVenta: string;
  anio: number;
  mes: number;
  nombreTipoProducto: string;
  nombreProveedor: string;
  nombreSucursal: string;
  nombreCiudad: string;
  nombreRegion: string;
  tipoPago: 'CN' | 'CR';
  cantidad: number;
  precio: number;
  total: number;
  vendedor: string;
}

export type ActiveContext = 'ventas' | 'inventario' | 'sucursales' | 'proveedores';

export type ActiveTab = 'Fact_Ventas' | 'Dim_Productos' | 'Dim_Sucursales' | 'Dim_Clientes';
