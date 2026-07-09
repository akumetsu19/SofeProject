import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ArrowLeft, Upload, X, AlertCircle, Clock, Banknote, Smartphone, ImagePlus } from 'lucide-react';
import { ProductCategory } from '../lib/types';
import { Alert, AlertDescription } from './ui/alert';
import { Checkbox } from './ui/checkbox';

interface CustomOrderFormProps {
  onBack: () => void;
  onSubmit: (orderData: any) => void;
}

export function CustomOrderForm({ onBack, onSubmit }: CustomOrderFormProps) {
  const [formData, setFormData] = useState({
    category: '' as ProductCategory | '',
    quantity: 1,
    size: '',
    notes: '',
    pickupInStore: true,
    estimatedDays: 3,
  });
  
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'gcash'>('cash');
  const [gcashRefNumber, setGcashRefNumber] = useState('');
  const [gcashRegisteredName, setGcashRegisteredName] = useState('');
  const [gcashProofImage, setGcashProofImage] = useState<File | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadedFiles([...uploadedFiles, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  // Calculate estimated completion time based on category and quantity
  const calculateEstimatedDays = () => {
    let baseDays = 3;
    
    if (formData.category === 'crochet' || formData.category === 'bouquets') {
      baseDays = 5;
    } else if (formData.category === 'tarpaulins') {
      baseDays = 4;
    } else if (formData.category === 'planners' || formData.category === 'lanyards') {
      baseDays = 7;
    }
    
    // Add extra days for large quantities
    if (formData.quantity > 50) {
      baseDays += 2;
    } else if (formData.quantity > 20) {
      baseDays += 1;
    }
    
    return baseDays;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all required fields
    if (!formData.category) {
      alert('Please select a product category');
      return;
    }
    
    if (uploadedFiles.length === 0) {
      alert('Please upload at least one design file');
      return;
    }
    
    if (formData.category === 'shirts' && !formData.size) {
      alert('Please select a size for shirts');
      return;
    }
    
    if (!agreedToTerms) {
      alert('Please agree to the custom order terms');
      return;
    }
    
    onSubmit({
      ...formData,
      files: uploadedFiles,
      estimatedDays: calculateEstimatedDays(),
      paymentMethod,
      gcashRefNumber: paymentMethod === 'gcash' ? gcashRefNumber : undefined,
      gcashRegisteredName: paymentMethod === 'gcash' ? gcashRegisteredName : undefined,
      gcashProofImage: paymentMethod === 'gcash' && gcashProofImage ? gcashProofImage.name : undefined,
      attachments: uploadedFiles.map(f => f.name),
    });
  };

  const estimatedDays = calculateEstimatedDays();

  return (
    <div className="container mx-auto px-6 md:px-8 py-10 md:py-12 max-w-3xl">
      <div className="mb-8">
        <Button variant="ghost" onClick={onBack} className="hover-bg-earthy rounded-full">
          <ArrowLeft className="size-4 mr-2" />
          Back to Home
        </Button>
      </div>

      <Card className="border-2 border-border bg-card rounded-3xl shadow-lg">
        <CardHeader className="p-8 md:p-10 bg-gradient-to-br from-muted/50 to-card border-b border-border">
          <CardTitle className="text-foreground">Custom Order Form</CardTitle>
          <p className="text-muted-foreground mt-3">
            Upload your design or describe what you need
          </p>
        </CardHeader>
        <CardContent className="p-8 md:p-10">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Category Selection */}
            <div className="space-y-3">
              <Label htmlFor="category" className="text-[#3d2817] dark:text-[#f8ede3]">
                Product Category *
              </Label>
              <Select 
                value={formData.category} 
                onValueChange={(value) => setFormData({ ...formData, category: value as ProductCategory })}
                required
              >
                <SelectTrigger className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="crochet">Crochet Items</SelectItem>
                  <SelectItem value="bouquets">Bouquets</SelectItem>
                  <SelectItem value="planners">Planners</SelectItem>
                  <SelectItem value="lanyards">Lanyards</SelectItem>
                  <SelectItem value="shirts">T-Shirts</SelectItem>
                  <SelectItem value="business-cards">Business Cards</SelectItem>
                  <SelectItem value="flyers">Flyers</SelectItem>
                  <SelectItem value="tarpaulins">Tarpaulins</SelectItem>
                  <SelectItem value="stickers">Stickers</SelectItem>
                  <SelectItem value="mugs">Mugs</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Size Selection (only for shirts) */}
            {formData.category === 'shirts' && (
              <div className="space-y-3">
                <Label htmlFor="size" className="text-[#3d2817] dark:text-[#f8ede3]">
                  Size *
                </Label>
                <Select 
                  value={formData.size} 
                  onValueChange={(value) => setFormData({ ...formData, size: value })}
                  required
                >
                  <SelectTrigger className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="XS">XS</SelectItem>
                    <SelectItem value="S">S</SelectItem>
                    <SelectItem value="M">M</SelectItem>
                    <SelectItem value="L">L</SelectItem>
                    <SelectItem value="XL">XL</SelectItem>
                    <SelectItem value="XXL">XXL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Quantity */}
            <div className="space-y-3">
              <Label htmlFor="quantity" className="text-[#3d2817] dark:text-[#f8ede3]">
                Quantity *
              </Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (!isNaN(val) && val > 0) {
                    setFormData({ ...formData, quantity: val });
                  }
                }}
                onBlur={(e) => {
                  const val = parseInt(e.target.value);
                  if (isNaN(val) || val < 1) {
                    setFormData({ ...formData, quantity: 1 });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                    e.preventDefault();
                  }
                }}
                className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                required
              />
            </div>

            {/* File Upload - REQUIRED */}
            <div className="space-y-3">
              <Label className="text-[#3d2817] dark:text-[#f8ede3]">
                Upload Design Files *
              </Label>
              <div className="border-2 border-dashed border-[#e8d5c4] dark:border-[#3d342f] rounded-2xl p-8 text-center bg-[#fef8f3] dark:bg-[#1a1614] hover:border-[#c4a57b] dark:hover:border-[#8b6f47] transition-colors">
                <Upload className="size-12 mx-auto mb-4 text-[#8b6f47] dark:text-[#c4a57b]" />
                <p className="text-[#8b6f47] dark:text-[#a89178] mb-4">
                  Drag and drop your files here, or click to browse
                </p>
                <Input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  className="max-w-xs mx-auto cursor-pointer"
                  required={uploadedFiles.length === 0}
                />
                <p className="text-xs text-[#8b6f47] dark:text-[#a89178] mt-2">
                  Accepted formats: Images (JPG, PNG) and PDF
                </p>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="space-y-2 mt-4">
                  <p className="text-sm text-[#6b9b7b] dark:text-[#7fb89e]">
                    {uploadedFiles.length} file(s) uploaded
                  </p>
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-[#e8f4ee] dark:bg-[#1d2d25] rounded-xl border border-[#6b9b7b] dark:border-[#3d4d45]">
                      <span className="text-[#3d2817] dark:text-[#f8ede3] truncate">{file.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                        className="hover:bg-red-500/10 hover:text-red-500 rounded-full"
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Additional Notes */}
            <div className="space-y-3">
              <Label htmlFor="notes" className="text-[#3d2817] dark:text-[#f8ede3]">
                Additional Notes
              </Label>
              <Textarea
                id="notes"
                placeholder="Any special instructions or design requirements..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={4}
                className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl resize-none"
              />
            </div>

            {/* Estimated Duration */}
            {formData.category && (
              <Alert className="bg-[#fff8ed] dark:bg-[#2d2820] border-[#f4b860] dark:border-[#5d4820]">
                <Clock className="size-4 text-[#d4941c] dark:text-[#f4b860]" />
                <AlertDescription className="text-[#5d4820] dark:text-[#ffedc8]">
                  <strong>Estimated Duration:</strong> {estimatedDays} business days
                  <br />
                  <span className="text-sm">This is an estimate and may vary based on order complexity and current workload.</span>
                </AlertDescription>
              </Alert>
            )}

            {/* Custom Order Agreement */}
            <Alert className="bg-[#e8f4ee] dark:bg-[#1d2d25] border-[#6b9b7b] dark:border-[#3d4d45]">
              <AlertCircle className="size-4 text-[#6b9b7b] dark:text-[#7fb89e]" />
              <AlertDescription className="text-[#2d4d3d] dark:text-[#c8e8d7]">
                <strong>Custom Order Notice:</strong>
                <ul className="list-disc list-inside mt-2 space-y-1 text-sm text-[#4d6d5d] dark:text-[#8ba89a]">
                  <li>Custom orders may experience delays due to the nature of customization</li>
                  <li>Design approval is required before production begins</li>
                  <li>Changes after approval may extend the completion time</li>
                  <li>We will keep you updated on the progress of your order</li>
                  <li>Pickup Option: In-store pickup only at Pantingan Pilar Bataan</li>
                </ul>
              </AlertDescription>
            </Alert>

            {/* Payment Method */}
            <div className="space-y-3">
              <Label className="text-[#3d2817] dark:text-[#f8ede3]">Payment Method *</Label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                    paymentMethod === 'cash'
                      ? 'border-[#8b6f47] dark:border-[#c4a57b] bg-[#f8ede3] dark:bg-[#2d2420]'
                      : 'border-[#e8d5c4] dark:border-[#3d342f] bg-[#fef8f3] dark:bg-[#1a1614] hover:border-[#c4a57b] dark:hover:border-[#8b6f47]'
                  }`}
                >
                  <Banknote className="size-6 text-[#8b6f47] dark:text-[#c4a57b]" />
                  <span className="text-sm font-medium text-[#3d2817] dark:text-[#f8ede3]">Cash</span>
                  <span className="text-xs text-[#8b6f47] dark:text-[#a89178]">Pay on pickup</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('gcash')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                    paymentMethod === 'gcash'
                      ? 'border-[#8b6f47] dark:border-[#c4a57b] bg-[#f8ede3] dark:bg-[#2d2420]'
                      : 'border-[#e8d5c4] dark:border-[#3d342f] bg-[#fef8f3] dark:bg-[#1a1614] hover:border-[#c4a57b] dark:hover:border-[#8b6f47]'
                  }`}
                >
                  <Smartphone className="size-6 text-[#8b6f47] dark:text-[#c4a57b]" />
                  <span className="text-sm font-medium text-[#3d2817] dark:text-[#f8ede3]">GCash</span>
                  <span className="text-xs text-[#8b6f47] dark:text-[#a89178]">Online payment</span>
                </button>
              </div>
            </div>

            {/* GCash Details */}
            {paymentMethod === 'gcash' && (
              <div className="space-y-4 p-4 rounded-2xl bg-[#fef8f3] dark:bg-[#1a1614] border border-[#e8d5c4] dark:border-[#3d342f]">
                <p className="text-sm text-[#8b6f47] dark:text-[#a89178]">
                  Please scan the GCash QR code and enter your payment details below.
                </p>
                <div className="space-y-3">
                  <Label htmlFor="gcash-ref" className="text-[#3d2817] dark:text-[#f8ede3]">
                    Reference Number *
                  </Label>
                  <Input
                    id="gcash-ref"
                    placeholder="Enter GCash reference number"
                    value={gcashRefNumber}
                    onChange={(e) => setGcashRefNumber(e.target.value)}
                    className="bg-white dark:bg-[#241e1c] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    required={paymentMethod === 'gcash'}
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="gcash-name" className="text-[#3d2817] dark:text-[#f8ede3]">
                    Registered Name / Number *
                  </Label>
                  <Input
                    id="gcash-name"
                    placeholder="Enter GCash registered name or number"
                    value={gcashRegisteredName}
                    onChange={(e) => setGcashRegisteredName(e.target.value)}
                    className="bg-white dark:bg-[#241e1c] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    required={paymentMethod === 'gcash'}
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[#3d2817] dark:text-[#f8ede3]">Proof of Payment *</Label>
                  <div className="border-2 border-dashed border-[#e8d5c4] dark:border-[#3d342f] rounded-2xl p-6 text-center bg-white dark:bg-[#241e1c] hover:border-[#c4a57b] dark:hover:border-[#8b6f47] transition-colors">
                    <ImagePlus className="size-8 mx-auto mb-2 text-[#8b6f47] dark:text-[#c4a57b]" />
                    <p className="text-xs text-[#8b6f47] dark:text-[#a89178] mb-2">
                      Upload screenshot of GCash payment receipt
                    </p>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setGcashProofImage(e.target.files[0]);
                        }
                      }}
                      className="max-w-xs mx-auto cursor-pointer"
                      required={paymentMethod === 'gcash' && !gcashProofImage}
                    />
                  </div>
                  {gcashProofImage && (
                    <div className="flex items-center justify-between p-3 bg-[#e8f4ee] dark:bg-[#1d2d25] rounded-xl border border-[#6b9b7b] dark:border-[#3d4d45]">
                      <span className="text-[#3d2817] dark:text-[#f8ede3] truncate">{gcashProofImage.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setGcashProofImage(null)}
                        className="hover:bg-red-500/10 hover:text-red-500 rounded-full"
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Agreement Checkbox */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#fef8f3] dark:bg-[#1a1614] border border-[#e8d5c4] dark:border-[#3d342f]">
              <Checkbox 
                id="terms" 
                checked={agreedToTerms}
                onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                className="mt-1"
              />
              <Label htmlFor="terms" className="text-sm text-[#3d2817] dark:text-[#f8ede3] cursor-pointer">
                I understand and agree to the custom order terms and acknowledge that my order may take longer than the estimated time due to customization requirements. *
              </Label>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onBack} 
                className="flex-1 rounded-full border-[#e8d5c4] dark:border-[#3d342f] text-[#8b6f47] dark:text-[#c4a57b] hover:bg-[#f8ede3] dark:hover:bg-[#2d2420]"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1 rounded-full bg-gradient-to-r from-[#8b6f47] to-[#a68357] hover:from-[#6d5737] hover:to-[#8b6f47] text-white shadow-lg" 
                disabled={!formData.category || uploadedFiles.length === 0 || !agreedToTerms}
              >
                Submit Order
              </Button>
            </div>

            <p className="text-xs text-center text-[#8b6f47] dark:text-[#a89178]">
              * Required fields
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
